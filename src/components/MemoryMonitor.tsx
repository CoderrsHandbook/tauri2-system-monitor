import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { SystemInfo } from '../types';
import { MemoryStick, Database, Layers } from 'lucide-react';
import { useDataRefresh } from '../contexts/DataContext';
import { cn } from '../lib/utils';

const MemoryMonitor: React.FC = () => {
    const { lastRefresh } = useDataRefresh();
    const [memoryInfo, setMemoryInfo] = useState<SystemInfo | null>(null);

    useEffect(() => {
        if (lastRefresh === 0) return;

        const fetchMemoryData = async () => {
            const info = await invoke<SystemInfo>('get_system_info');
            setMemoryInfo(info);
        };

        fetchMemoryData();
    }, [lastRefresh]);

    if (!memoryInfo) return (
        <div className="flex h-full items-center justify-center text-slate-400">
            <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                <span className="text-sm">Loading memory data...</span>
            </div>
        </div>
    );

    const memoryUsagePercent = (memoryInfo.memory_used / memoryInfo.memory_total) * 100;
    const swapUsagePercent = memoryInfo.swap_total > 0
        ? (memoryInfo.swap_used / memoryInfo.swap_total) * 100
        : 0;

    const formatBytes = (bytes: number) => {
        const gb = bytes / (1024 * 1024 * 1024);
        return `${gb.toFixed(2)} GB`;
    };

    const getUsageColor = (percent: number) => {
        if (percent > 85) return { gradient: 'from-red-500 to-red-600', text: 'text-red-600', bg: 'bg-red-100' };
        if (percent > 70) return { gradient: 'from-amber-500 to-amber-600', text: 'text-amber-600', bg: 'bg-amber-100' };
        return { gradient: 'from-blue-500 to-blue-600', text: 'text-blue-600', bg: 'bg-blue-100' };
    };

    const ramColors = getUsageColor(memoryUsagePercent);
    const swapColors = getUsageColor(swapUsagePercent);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/20">
                    <MemoryStick className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h2 className="text-base font-semibold text-slate-800">Memory Usage</h2>
                    <p className="text-xs text-slate-500">RAM & Virtual Memory</p>
                </div>
            </div>

            <div className="space-y-6 flex-1">
                {/* RAM Section */}
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Database className="h-4 w-4 text-blue-500" />
                            <span className="text-sm font-semibold text-slate-700">RAM</span>
                        </div>
                        <span className={cn("text-xl font-bold", ramColors.text)}>
                            {memoryUsagePercent.toFixed(1)}%
                        </span>
                    </div>

                    <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden mb-3">
                        <div
                            className={cn("absolute inset-y-0 left-0 rounded-full bg-gradient-to-r transition-all duration-700 ease-out", ramColors.gradient)}
                            style={{ width: `${memoryUsagePercent}%` }}
                        />
                    </div>

                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">
                            <span className="font-medium text-slate-700">{formatBytes(memoryInfo.memory_used)}</span> used
                        </span>
                        <span className="text-slate-500">
                            of <span className="font-medium text-slate-700">{formatBytes(memoryInfo.memory_total)}</span>
                        </span>
                    </div>
                </div>

                {/* Swap Section */}
                {memoryInfo.swap_total > 0 && (
                    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <Layers className="h-4 w-4 text-purple-500" />
                                <span className="text-sm font-semibold text-slate-700">Swap</span>
                            </div>
                            <span className={cn("text-xl font-bold", swapColors.text)}>
                                {swapUsagePercent.toFixed(1)}%
                            </span>
                        </div>

                        <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden mb-3">
                            <div
                                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-700 ease-out"
                                style={{ width: `${swapUsagePercent}%` }}
                            />
                        </div>

                        <div className="flex justify-between text-xs">
                            <span className="text-slate-500">
                                <span className="font-medium text-slate-700">{formatBytes(memoryInfo.swap_used)}</span> used
                            </span>
                            <span className="text-slate-500">
                                of <span className="font-medium text-slate-700">{formatBytes(memoryInfo.swap_total)}</span>
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Stats Footer */}
            <div className="mt-auto pt-4 grid grid-cols-2 gap-3">
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-3 rounded-xl border border-emerald-200">
                    <p className="text-xs text-emerald-600 font-medium mb-0.5">Available</p>
                    <p className="text-sm font-bold text-emerald-700">{formatBytes(memoryInfo.memory_available)}</p>
                </div>
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-3 rounded-xl border border-slate-200">
                    <p className="text-xs text-slate-500 font-medium mb-0.5">Total Capacity</p>
                    <p className="text-sm font-bold text-slate-700">{formatBytes(memoryInfo.memory_total)}</p>
                </div>
            </div>
        </div>
    );
};

export default MemoryMonitor;
