mod monitor;
use monitor::SystemMonitor;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let monitor = SystemMonitor::new();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(monitor)
        .invoke_handler(tauri::generate_handler![
            monitor::get_system_info,
            monitor::get_cpu_per_core,
            monitor::get_disk_info,
            monitor::get_network_info,
            monitor::get_processes,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
