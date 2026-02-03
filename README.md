# 🖥️ Tauri 2.0 System Monitor

<div align="center">

![Tauri](https://img.shields.io/badge/Tauri-2.0-FFC131?style=for-the-badge&logo=tauri&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-Latest-000000?style=for-the-badge&logo=rust&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**A beautiful, real-time system monitoring application built with Tauri 2.0, React, and Rust.**

[📖 Tutorial Series](https://codershandbook.com/page/tauri-2-0-tutorial-series-complete-guide) • [🐛 Report Bug](https://github.com/CoderrsHandbook/tauri2-system-monitor/issues) • [✨ Request Feature](https://github.com/CoderrsHandbook/tauri2-system-monitor/issues)

</div>

---

## 📸 Screenshots

The application features a modern, professional light-themed UI with glass morphism effects:

- **CPU Monitor** - Real-time CPU usage with per-core breakdown and historical chart
- **Memory Monitor** - RAM and Swap usage with visual progress bars
- **Disk Monitor** - Storage drives with usage percentages
- **Process List** - Top processes sorted by CPU/Memory with search functionality

---

## ✨ Features

### 🎯 Core Features
- **Real-time Monitoring** - Live updates every second
- **CPU Tracking** - Overall and per-core CPU usage with historical graph
- **Memory Analysis** - RAM and Swap memory monitoring
- **Disk Usage** - All mounted drives with free/total space
- **Process Manager** - View top 50 processes by CPU or memory usage
- **Search & Sort** - Filter processes and sort by different metrics

### 🎨 Design Features
- **Modern Light Theme** - Professional, clean aesthetic
- **Glass Morphism** - Frosted glass effect on cards
- **Responsive Layout** - Works on various window sizes
- **Smooth Animations** - Subtle hover effects and transitions
- **Color-coded Indicators** - Visual feedback for usage levels (green/amber/red)

### ⚡ Technical Highlights
- **Native Performance** - Rust backend for efficient system calls
- **Windows Optimized** - Custom Windows API fallback for reliable CPU monitoring
- **Cross-platform Ready** - Built with cross-platform compatibility in mind
- **Hot Reload** - Fast development with Vite HMR

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Tauri 2.0** | Desktop application framework |
| **React 18** | Frontend UI library |
| **TypeScript** | Type-safe JavaScript |
| **Rust** | Backend system monitoring |
| **Vite** | Build tool and dev server |
| **Tailwind CSS** | Utility-first styling |
| **Chart.js** | CPU usage visualization |
| **sysinfo** | Rust crate for system information |
| **Lucide React** | Beautiful icon library |

---

## 📦 Installation

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v20.19+ or v22.12+)
- **Rust** (latest stable)
- **Tauri CLI** (v2.0+)

### Clone the Repository

```bash
git clone https://github.com/CoderrsHandbook/tauri2-system-monitor.git
cd tauri2-system-monitor
```

### Install Dependencies

```bash
# Install Node.js dependencies
npm install
```

### Run in Development Mode

```bash
# Start the development server
npm run tauri dev
```

### Build for Production

```bash
# Create production build
npm run tauri build
```

The built application will be available in `src-tauri/target/release/`.

---

## 📁 Project Structure

```
tauri2-system-monitor/
├── src/                          # React frontend
│   ├── components/               # UI components
│   │   ├── CPUMonitor.tsx       # CPU usage display
│   │   ├── MemoryMonitor.tsx    # Memory usage display
│   │   ├── DiskMonitor.tsx      # Disk usage display
│   │   └── ProcessList.tsx      # Process table
│   ├── contexts/                 # React contexts
│   │   └── DataContext.tsx      # Data refresh context
│   ├── assets/                   # Static assets
│   ├── types/                    # TypeScript types
│   ├── lib/                      # Utility functions
│   ├── App.tsx                   # Main app component
│   ├── App.css                   # Global styles
│   └── main.tsx                  # Entry point
├── src-tauri/                    # Rust backend
│   ├── src/
│   │   ├── main.rs              # Tauri entry point
│   │   └── monitor.rs           # System monitoring logic
│   ├── Cargo.toml               # Rust dependencies
│   └── tauri.conf.json          # Tauri configuration
├── package.json                  # Node.js dependencies
├── vite.config.ts               # Vite configuration
└── README.md                    # This file
```

---

## 🔧 Configuration

### Tauri Configuration

The main Tauri configuration is in `src-tauri/tauri.conf.json`:

```json
{
  "productName": "{Coders Handbook} System Monitor",
  "version": "0.1.0",
  "app": {
    "windows": [
      {
        "title": "{Coders Handbook} System Monitor",
        "width": 800,
        "height": 600
      }
    ]
  }
}
```

### Backend Commands

The Rust backend exposes the following Tauri commands:

| Command | Description |
|---------|-------------|
| `get_system_info` | CPU usage, memory stats, uptime |
| `get_cpu_per_core` | Per-core CPU usage percentages |
| `get_disk_info` | List of disks with usage |
| `get_network_info` | Network bytes sent/received |
| `get_processes` | Top 50 processes by CPU |

---

## 🐛 Known Issues & Solutions

### Windows CPU Usage Shows 0%

The application includes a fallback mechanism using the Windows `GetSystemTimes` API when the standard `sysinfo` crate returns 0%. This is automatically handled.

### Performance Counters Disabled

If Windows performance counters are disabled, the application will still work using the native Windows API fallback.

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Tauri](https://tauri.app/) - For the amazing desktop framework
- [sysinfo](https://crates.io/crates/sysinfo) - Rust crate for system information
- [Lucide](https://lucide.dev/) - Beautiful open-source icons
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

---

## 📚 Learn More

This project is part of the **Tauri 2.0 Tutorial Series** by Coders Handbook.

<div align="center">

### 📖 [Read the Complete Tutorial Series](https://codershandbook.com/page/tauri-2-0-tutorial-series-complete-guide)

Learn how to build desktop applications with Tauri 2.0, React, and Rust from scratch!

---

**Made with ❤️ by [{Coders Handbook}](https://codershandbook.com)**

</div>
