import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { ProcessInfo } from '../types';
import { Activity, Search, Cpu, HardDrive } from 'lucide-react';
import { useDataRefresh } from '../contexts/DataContext';
import { cn } from '../lib/utils';

const ProcessList: React.FC = () => {
    const { lastRefresh } = useDataRefresh();
    const [processes, setProcesses] = useState<ProcessInfo[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<'cpu' | 'memory'>('cpu');

    useEffect(() => {
        if (lastRefresh === 0) return;

        const fetchProcesses = async () => {
            try {
                const procs = await invoke<ProcessInfo[]>('get_processes');
                setProcesses(procs);
            } catch (error) {
                console.error("Failed to fetch processes:", error);
            }
        };
        fetchProcesses();
    }, [lastRefresh]);

    const formatBytes = (bytes: number) => {
        const mb = bytes / (1024 * 1024);
        if (mb >= 1024) {
            return `${(mb / 1024).toFixed(1)} GB`;
        }
        return `${mb.toFixed(1)} MB`;
    };

    const filteredProcesses = processes
        .filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.pid.toString().includes(searchTerm)
        )
        .sort((a, b) => {
            if (sortBy === 'cpu') return b.cpu_usage - a.cpu_usage;
            return b.memory - a.memory;
        });

    const getCpuBadgeColor = (usage: number) => {
        if (usage > 50) return 'bg-red-100 text-red-700 border-red-200';
        if (usage > 20) return 'bg-amber-100 text-amber-700 border-amber-200';
        if (usage > 5) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        return 'bg-slate-100 text-slate-600 border-slate-200';
    };

    const getStatusBadge = (status: string) => {
        const isRunning = status.toLowerCase().includes('run');
        if (isRunning) {
            return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        }
        return 'bg-slate-100 text-slate-500 border-slate-200';
    };

    return (
        <div className="flex flex-col h-full max-h-[500px]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg shadow-purple-500/20">
                        <Activity className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold text-slate-800">Running Processes</h2>
                        <p className="text-xs text-slate-500">{processes.length} active processes</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                    {/* Sort Buttons */}
                    <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden">
                        <button
                            onClick={() => setSortBy('cpu')}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors",
                                sortBy === 'cpu'
                                    ? "bg-purple-100 text-purple-700"
                                    : "text-slate-600 hover:bg-slate-50"
                            )}
                        >
                            <Cpu className="h-3.5 w-3.5" />
                            CPU
                        </button>
                        <button
                            onClick={() => setSortBy('memory')}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border-l border-slate-200",
                                sortBy === 'memory'
                                    ? "bg-purple-100 text-purple-700"
                                    : "text-slate-600 hover:bg-slate-50"
                            )}
                        >
                            <HardDrive className="h-3.5 w-3.5" />
                            Memory
                        </button>
                    </div>

                    {/* Search */}
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search processes..."
                            className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-700 
                                       focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 
                                       placeholder-slate-400 transition-all shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Table Container */}
            <div className="flex-1 overflow-hidden border border-slate-200 rounded-xl bg-white shadow-sm flex flex-col">
                <div className="overflow-auto custom-scrollbar flex-1">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">PID</th>
                                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Process Name</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">CPU</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Memory</th>
                                <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredProcesses.slice(0, 50).map((proc, index) => (
                                <tr
                                    key={proc.pid}
                                    className={cn(
                                        "group hover:bg-purple-50/50 transition-colors",
                                        index % 2 === 0 ? "bg-white" : "bg-slate-50/30"
                                    )}
                                >
                                    <td className="px-5 py-2.5 font-mono text-xs text-slate-500 group-hover:text-slate-700">
                                        {proc.pid}
                                    </td>
                                    <td className="px-5 py-2.5 font-medium text-slate-700 group-hover:text-slate-900 truncate max-w-[200px]" title={proc.name}>
                                        {proc.name}
                                    </td>
                                    <td className="px-5 py-2.5 text-right">
                                        <span className={cn(
                                            "inline-flex px-2 py-0.5 rounded-md text-xs font-semibold border",
                                            getCpuBadgeColor(proc.cpu_usage)
                                        )}>
                                            {proc.cpu_usage.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="px-5 py-2.5 text-right font-mono text-xs text-slate-600">
                                        {formatBytes(proc.memory)}
                                    </td>
                                    <td className="px-5 py-2.5 text-center">
                                        <span className={cn(
                                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold border",
                                            getStatusBadge(proc.status)
                                        )}>
                                            {proc.status.replace(/"/g, '')}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer */}
                <div className="bg-slate-50 border-t border-slate-200 px-5 py-2.5 flex justify-between items-center">
                    <span className="text-xs text-slate-500">
                        Showing <span className="font-semibold text-slate-700">{Math.min(filteredProcesses.length, 50)}</span> of <span className="font-semibold text-slate-700">{processes.length}</span> processes
                    </span>
                    <span className="text-xs text-slate-400">
                        Sorted by {sortBy === 'cpu' ? 'CPU usage' : 'memory usage'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default ProcessList;
