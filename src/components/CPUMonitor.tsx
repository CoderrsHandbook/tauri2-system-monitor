import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { invoke } from '@tauri-apps/api/core';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Cpu, TrendingUp } from 'lucide-react';
import { useDataRefresh } from '../contexts/DataContext';
import { cn } from '../lib/utils';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const CPUMonitor: React.FC = () => {
    const { lastRefresh } = useDataRefresh();
    const [cpuUsage, setCpuUsage] = useState<number>(0);
    const [cpuHistory, setCpuHistory] = useState<number[]>([]);
    const [perCoreUsage, setPerCoreUsage] = useState<number[]>([]);

    useEffect(() => {
        if (lastRefresh === 0) return;

        const fetchCPUData = async () => {
            try {
                const info = await invoke<{ cpu_usage: number }>('get_system_info');
                const coreUsage = await invoke<number[]>('get_cpu_per_core');

                setCpuUsage(info.cpu_usage);
                setPerCoreUsage(coreUsage);

                setCpuHistory((prev) => {
                    const newHistory = [...prev, info.cpu_usage];
                    return newHistory.slice(-60);
                });
            } catch (error) {
                console.error('Failed to fetch CPU data:', error);
            }
        };

        fetchCPUData();
    }, [lastRefresh]);

    const chartData = {
        labels: cpuHistory.map((_, i) => `${i}s`),
        datasets: [
            {
                label: 'CPU Usage (%)',
                data: cpuHistory,
                borderColor: '#10b981',
                backgroundColor: (context: any) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 180);
                    gradient.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
                    gradient.addColorStop(1, 'rgba(16, 185, 129, 0.02)');
                    return gradient;
                },
                borderWidth: 2.5,
                pointRadius: 0,
                tension: 0.4,
                fill: true,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                grid: {
                    color: 'rgba(148, 163, 184, 0.1)',
                },
                ticks: {
                    color: '#94a3b8',
                    font: {
                        family: 'Inter, sans-serif',
                        size: 10
                    }
                },
                border: {
                    display: false
                }
            },
            x: {
                display: false,
            }
        },
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                mode: 'index' as const,
                intersect: false,
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                titleColor: '#1e293b',
                bodyColor: '#10b981',
                borderColor: '#e2e8f0',
                borderWidth: 1,
                padding: 12,
                displayColors: false,
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }
        },
        animation: {
            duration: 0,
        },
    };

    const getUsageColor = (usage: number) => {
        if (usage > 80) return { text: 'text-red-600', bg: 'bg-red-500', bgLight: 'bg-red-100' };
        if (usage > 60) return { text: 'text-amber-600', bg: 'bg-amber-500', bgLight: 'bg-amber-100' };
        return { text: 'text-emerald-600', bg: 'bg-emerald-500', bgLight: 'bg-emerald-100' };
    };

    const usageColors = getUsageColor(cpuUsage);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg shadow-emerald-500/20">
                        <Cpu className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold text-slate-800">CPU Usage</h2>
                        <p className="text-xs text-slate-500">Processor utilization</p>
                    </div>
                </div>
                <div className={cn("px-4 py-2 rounded-xl flex items-center gap-2", usageColors.bgLight)}>
                    <TrendingUp className={cn("h-4 w-4", usageColors.text)} />
                    <span className={cn("text-lg font-bold", usageColors.text)}>
                        {cpuUsage.toFixed(1)}%
                    </span>
                </div>
            </div>

            {/* Chart */}
            <div className="h-44 mb-5 bg-slate-50/50 rounded-xl p-3 border border-slate-100">
                <Line data={chartData} options={chartOptions} />
            </div>

            {/* Per-Core Usage */}
            <div className="flex-1 overflow-hidden">
                <h3 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Core Activity</h3>
                <div className="grid grid-cols-4 gap-2 max-h-32 overflow-y-auto custom-scrollbar pr-1">
                    {perCoreUsage.slice(0, 8).map((usage, index) => {
                        const coreColors = getUsageColor(usage);
                        return (
                            <div
                                key={index}
                                className="bg-white p-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all group"
                            >
                                <div className="flex justify-between items-center text-xs mb-2">
                                    <span className="text-slate-500 font-medium">C{index}</span>
                                    <span className={cn("font-bold", coreColors.text)}>
                                        {usage.toFixed(0)}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className={cn("h-full rounded-full transition-all duration-500", coreColors.bg)}
                                        style={{ width: `${Math.min(usage, 100)}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default CPUMonitor;
