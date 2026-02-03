import CPUMonitor from './components/CPUMonitor';
import MemoryMonitor from './components/MemoryMonitor';
import DiskMonitor from './components/DiskMonitor';
import ProcessList from './components/ProcessList';
import { DataProvider } from './contexts/DataContext';
import './App.css';
import { LayoutDashboard, Zap } from 'lucide-react';
import codersHandbookLogo from './assets/coders-handbook-logo.png';

function App() {
  return (
    <DataProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-800 font-sans selection:bg-blue-100">
        {/* Header */}
        <header className="fixed top-0 inset-x-0 z-50 glass-card border-b border-slate-200/60 h-16">
          <div className="container mx-auto px-6 h-full flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <LayoutDashboard className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900">Coders Handbook System Monitor</h1>
                <p className="text-xs text-slate-500 font-medium">Real-time Performance Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-semibold text-emerald-700">Live</span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-xs font-medium text-slate-600">Tauri v2.0</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-6 pt-24 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* CPU Monitor Card */}
            <div className="glass-card rounded-2xl border border-slate-200/60 p-6 shadow-soft-lg hover:shadow-xl transition-shadow duration-300">
              <CPUMonitor />
            </div>

            {/* Memory Monitor Card */}
            <div className="glass-card rounded-2xl border border-slate-200/60 p-6 shadow-soft-lg hover:shadow-xl transition-shadow duration-300">
              <MemoryMonitor />
            </div>

            {/* Disk Monitor Card */}
            <div className="glass-card rounded-2xl border border-slate-200/60 p-6 shadow-soft-lg hover:shadow-xl transition-shadow duration-300">
              <DiskMonitor />
            </div>

            {/* Process List - Full Width */}
            <div className="col-span-1 md:col-span-2 lg:col-span-3 glass-card rounded-2xl border border-slate-200/60 p-6 shadow-soft-lg">
              <ProcessList />
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-8 text-center">
            <p className="text-xs text-slate-400">
              Built with <span className="text-red-400">♥</span> using Tauri + React
            </p>
          </footer>
        </main>

        {/* Floating Branding */}
        <a
          href="https://codershandbook.com/page/tauri-2-0-tutorial-series-complete-guide"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 group"
        >
          <div className="flex items-center gap-3 px-5 py-2.5 bg-white/90 backdrop-blur-md border border-slate-200 rounded-full shadow-lg shadow-slate-900/10 hover:shadow-xl hover:bg-white hover:border-slate-300 transition-all duration-300 hover:scale-105">
            <img
              src={codersHandbookLogo}
              alt="Coders Handbook"
              className="h-7 w-7 rounded-lg shadow-sm"
            />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                {"{Coders Handbook}"}
              </span>
              <span className="text-[10px] text-slate-500 group-hover:text-blue-500 transition-colors">
                Tauri 2.0 Tutorial Series
              </span>
            </div>
            <svg
              className="h-4 w-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </div>
        </a>
      </div>
    </DataProvider>
  );
}

export default App;
