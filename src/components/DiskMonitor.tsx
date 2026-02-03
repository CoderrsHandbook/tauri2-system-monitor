import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import type { DiskInfo } from '../types';
import { HardDrive, Database } from 'lucide-react';
import { useDataRefresh } from '../contexts/DataContext';
import { cn } from '../lib/utils';

const DiskMonitor: React.FC = () => {
    const { lastRefresh } = useDataRefresh();
    const [disks, setDisks] = useState<DiskInfo[]>([]);

    useEffect(() => {
        if (lastRefresh === 0) return;

        const fetchDiskData = async () => {
            const diskInfo = await invoke<DiskInfo[]>('get_disk_info');
            setDisks(diskInfo);
        };

        fetchDiskData();
    }, [lastRefresh]);

    const formatBytes = (bytes: number) => {
        const gb = bytes / (1024 * 1024 * 1024);
        if (gb >= 1000) {
            return `${(gb / 1024).toFixed(2)} TB`;
        }
        return `${gb.toFixed(2)} GB`;
    };

    const getUsageColor = (percent: number) => {
        if (percent > 90) return { gradient: 'from-red-500 to-red-600', text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
        if (percent > 75) return { gradient: 'from-amber-500 to-amber-600', text: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
        return { gradient: 'from-orange-500 to-orange-600', text: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' };
    };

    const getDiskIcon = (index: number) => {
        const colors = [
            'from-orange-400 to-orange-500',
            'from-amber-400 to-amber-500',
            'from-yellow-400 to-yellow-500',
            'from-lime-400 to-lime-500',
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/20">
                    <HardDrive className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h2 className="text-base font-semibold text-slate-800">Disk Usage</h2>
                    <p className="text-xs text-slate-500">{disks.length} drive{disks.length !== 1 ? 's' : ''} detected</p>
                </div>
            </div>

            {/* Disk List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                {disks.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-slate-400">
                        <div className="flex flex-col items-center gap-2">
                            <div className="h-8 w-8 border-2 border-orange-500/30 border-t-orange-500 rounded-full animate-spin"></div>
                            <span className="text-sm">Scanning drives...</span>
                        </div>
                    </div>
                ) : (
                    disks.map((disk, index) => {
                        const colors = getUsageColor(disk.usage_percent);
                        return (
                            <div
                                key={index}
                                className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all group"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className={cn("h-10 w-10 rounded-lg bg-gradient-to-br flex items-center justify-center shadow-sm", getDiskIcon(index))}>
                                        <Database className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-sm font-semibold text-slate-800 truncate">
                                            {disk.name || "Local Disk"}
                                        </h3>
                                        <p className="text-xs text-slate-500 font-mono truncate">{disk.mount_point}</p>
                                    </div>
                                    <div className={cn("px-3 py-1.5 rounded-lg", colors.bg, colors.border, "border")}>
                                        <span className={cn("text-sm font-bold", colors.text)}>
                                            {disk.usage_percent.toFixed(1)}%
                                        </span>
                                    </div>
                                </div>

                                <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3">
                                    <div
                                        className={cn("absolute inset-y-0 left-0 rounded-full bg-gradient-to-r transition-all duration-700 ease-out", colors.gradient)}
                                        style={{ width: `${disk.usage_percent}%` }}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-2.5 py-2">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                                        <div>
                                            <span className="text-[10px] text-slate-500 uppercase block">Free</span>
                                            <span className="text-xs font-semibold text-slate-700">{formatBytes(disk.available_space)}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-2.5 py-2">
                                        <div className="h-2 w-2 rounded-full bg-slate-400"></div>
                                        <div>
                                            <span className="text-[10px] text-slate-500 uppercase block">Total</span>
                                            <span className="text-xs font-semibold text-slate-700">{formatBytes(disk.total_space)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default DiskMonitor;
