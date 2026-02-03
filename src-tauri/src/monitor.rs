use serde::{Deserialize, Serialize};
use sysinfo::{System, Disks, Networks};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct SystemInfo {
    pub cpu_usage: f32,
    pub cpu_count: usize,
    pub memory_total: u64,
    pub memory_used: u64,
    pub memory_available: u64,
    pub swap_total: u64,
    pub swap_used: u64,
    pub uptime: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DiskInfo {
    pub name: String,
    pub mount_point: String,
    pub total_space: u64,
    pub available_space: u64,
    pub usage_percent: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct NetworkInfo {
    pub bytes_received: u64,
    pub bytes_sent: u64,
    pub packets_received: u64,
    pub packets_sent: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProcessInfo {
    pub pid: u32,
    pub name: String,
    pub cpu_usage: f32,
    pub memory: u64,
    pub status: String,
}

#[derive(Default)]
struct CachedState {
    sys_info: SystemInfo,
    cpu_per_core: Vec<f32>,
    disk_info: Vec<DiskInfo>,
    network_info: NetworkInfo,
    processes: Vec<ProcessInfo>,
}

pub struct SystemMonitor {
    state: Arc<Mutex<CachedState>>,
}

impl SystemMonitor {
    pub fn new() -> Self {
        let state = Arc::new(Mutex::new(CachedState::default()));
        let state_clone = state.clone();

        thread::spawn(move || {
            // Use System::new_all() for complete initialization including CPU
            let mut sys = System::new_all();
            let mut disks = Disks::new_with_refreshed_list();
            let mut networks = Networks::new_with_refreshed_list();

            // Initial refresh to prime CPU deltas - MUST sleep between refreshes for accurate readings
            // CPU usage is calculated as delta between two measurements
            thread::sleep(Duration::from_millis(200));
            sys.refresh_cpu_all();
            thread::sleep(Duration::from_millis(200));
            sys.refresh_cpu_all();

            loop {
                // Sleep first to maintain interval - CPU usage calculation requires time delta
                thread::sleep(Duration::from_millis(1000));

                // 1. Refresh Data - use refresh_cpu_all() for complete CPU data
                sys.refresh_cpu_all();
                sys.refresh_memory();
                disks.refresh(true);  // true = remove disks that no longer exist
                networks.refresh(true);  // true = remove interfaces that no longer exist

                // 2. Get CPU usage - try sysinfo first, fall back to Windows API if needed
                let cpu_count = sys.cpus().len();
                
                // Try sysinfo first
                let mut cpu_per_core: Vec<f32> = sys.cpus().iter().map(|c| c.cpu_usage()).collect();
                let mut global_cpu = if cpu_per_core.is_empty() {
                    0.0
                } else {
                    cpu_per_core.iter().sum::<f32>() / cpu_per_core.len() as f32
                };

                // WINDOWS FALLBACK: If sysinfo returns 0, use GetSystemTimes directly
                #[cfg(target_os = "windows")]
                {
                    use std::sync::atomic::{AtomicU64, Ordering};
                    static PREV_IDLE: AtomicU64 = AtomicU64::new(0);
                    static PREV_TOTAL: AtomicU64 = AtomicU64::new(0);
                    
                    if global_cpu < 0.01 {
                        // Use Windows GetSystemTimes API
                        #[repr(C)]
                        #[derive(Default)]
                        struct FILETIME {
                            dw_low_date_time: u32,
                            dw_high_date_time: u32,
                        }
                        
                        extern "system" {
                            fn GetSystemTimes(
                                idle_time: *mut FILETIME,
                                kernel_time: *mut FILETIME,
                                user_time: *mut FILETIME,
                            ) -> i32;
                        }
                        
                        fn filetime_to_u64(ft: &FILETIME) -> u64 {
                            ((ft.dw_high_date_time as u64) << 32) | (ft.dw_low_date_time as u64)
                        }
                        
                        unsafe {
                            let mut idle = FILETIME::default();
                            let mut kernel = FILETIME::default();
                            let mut user = FILETIME::default();
                            
                            if GetSystemTimes(&mut idle, &mut kernel, &mut user) != 0 {
                                let idle_time = filetime_to_u64(&idle);
                                let kernel_time = filetime_to_u64(&kernel);
                                let user_time = filetime_to_u64(&user);
                                let total_time = kernel_time + user_time;
                                
                                let prev_idle = PREV_IDLE.load(Ordering::Relaxed);
                                let prev_total = PREV_TOTAL.load(Ordering::Relaxed);
                                
                                if prev_total > 0 {
                                    let idle_delta = idle_time.saturating_sub(prev_idle);
                                    let total_delta = total_time.saturating_sub(prev_total);
                                    
                                    if total_delta > 0 {
                                        // CPU usage = (total - idle) / total * 100
                                        let usage = 100.0 * (1.0 - (idle_delta as f64 / total_delta as f64));
                                        global_cpu = usage.max(0.0).min(100.0) as f32;
                                        // Distribute evenly across cores
                                        cpu_per_core = vec![global_cpu; cpu_count];
                                    }
                                }
                                
                                PREV_IDLE.store(idle_time, Ordering::Relaxed);
                                PREV_TOTAL.store(total_time, Ordering::Relaxed);
                            }
                        }
                    }
                }

                let cores_usage: Vec<f32> = cpu_per_core.iter().take(4).cloned().collect();

                // Debug log
                println!("Debug: CPU Count: {}, Global CPU: {:.1}%, Cores (first 4): {:?}", cpu_count, global_cpu, cores_usage);

                let sys_info = SystemInfo {
                    cpu_usage: global_cpu,
                    cpu_count: cpu_count,
                    memory_total: sys.total_memory(),
                    memory_used: sys.used_memory(),
                    memory_available: sys.available_memory(),
                    swap_total: sys.total_swap(),
                    swap_used: sys.used_swap(),
                    uptime: System::uptime(),
                };



                let disk_info: Vec<DiskInfo> = disks.iter().map(|disk| {
                    let total = disk.total_space();
                    let available = disk.available_space();
                    let used = total - available;
                    let usage_percent = if total > 0 {
                        (used as f32 / total as f32) * 100.0
                    } else { 0.0 };
                    
                    DiskInfo {
                        name: disk.name().to_string_lossy().to_string(),
                        mount_point: disk.mount_point().to_string_lossy().to_string(),
                        total_space: total,
                        available_space: available,
                        usage_percent,
                    }
                }).collect();

                // Network
                let mut total_received = 0;
                let mut total_sent = 0;
                let mut total_packets_received = 0;
                let mut total_packets_sent = 0;
                
                for (_interface_name, data) in networks.iter() {
                    total_received += data.received();
                    total_sent += data.transmitted();
                    total_packets_received += data.packets_received();
                    total_packets_sent += data.packets_transmitted();
                }
                let network_info = NetworkInfo {
                    bytes_received: total_received,
                    bytes_sent: total_sent,
                    packets_received: total_packets_received,
                    packets_sent: total_packets_sent,
                };

                // Processes - refresh with sysinfo 0.33 API
                use sysinfo::ProcessesToUpdate;
                sys.refresh_processes(ProcessesToUpdate::All, true);
                let mut processes: Vec<ProcessInfo> = sys.processes().iter().map(|(pid, process)| {
                    ProcessInfo {
                        pid: pid.as_u32(),
                        name: process.name().to_string_lossy().to_string(),
                        cpu_usage: process.cpu_usage(),
                        memory: process.memory(),
                        status: format!("{:?}", process.status()),
                    }
                }).collect();
                processes.sort_by(|a, b| b.cpu_usage.partial_cmp(&a.cpu_usage).unwrap());
                processes.truncate(50);

                // 3. Update Shared State
                {
                    let mut lock = state_clone.lock().unwrap();
                    lock.sys_info = sys_info;
                    lock.cpu_per_core = cpu_per_core;
                    lock.disk_info = disk_info;
                    lock.network_info = network_info;
                    lock.processes = processes;
                }
            }
        });

        Self { state }
    }

    pub fn get_system_info(&self) -> SystemInfo {
        self.state.lock().unwrap().sys_info.clone()
    }

    pub fn get_cpu_per_core(&self) -> Vec<f32> {
        self.state.lock().unwrap().cpu_per_core.clone()
    }

    pub fn get_disk_info(&self) -> Vec<DiskInfo> {
        self.state.lock().unwrap().disk_info.clone()
    }

    pub fn get_network_info(&self) -> NetworkInfo {
        self.state.lock().unwrap().network_info.clone()
    }

    pub fn get_processes(&self) -> Vec<ProcessInfo> {
        self.state.lock().unwrap().processes.clone()
    }
}

// Tauri commands

#[tauri::command]
pub async fn get_system_info(
    monitor: tauri::State<'_, SystemMonitor>
) -> Result<SystemInfo, String> {
    Ok(monitor.get_system_info())
}

#[tauri::command]
pub async fn get_cpu_per_core(
    monitor: tauri::State<'_, SystemMonitor>
) -> Result<Vec<f32>, String> {
    Ok(monitor.get_cpu_per_core())
}

#[tauri::command]
pub async fn get_disk_info(
    monitor: tauri::State<'_, SystemMonitor>
) -> Result<Vec<DiskInfo>, String> {
    Ok(monitor.get_disk_info())
}

#[tauri::command]
pub async fn get_network_info(
    monitor: tauri::State<'_, SystemMonitor>
) -> Result<NetworkInfo, String> {
    Ok(monitor.get_network_info())
}

#[tauri::command]
pub async fn get_processes(
    monitor: tauri::State<'_, SystemMonitor>
) -> Result<Vec<ProcessInfo>, String> {
    Ok(monitor.get_processes())
}
