"use client";

import { useEffect, useState } from "react";
import { api, DashboardStats, ModelStats, TimelineEntry, RecentDetection } from "@/lib/api";
import {
    ShieldAlert,
    Activity,
    Crosshair,
    AlertTriangle
} from "lucide-react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

// Chart Theme Configuration
const chartTheme = {
    text: '#94a3b8',
    grid: '#1e293b',
    colors: {
        normal: '#2ecc71',
        dos: '#ff4757',
        probe: '#f39c12',
        r2l: '#9b59b6',
        u2r: '#e74c3c'
    }
};

const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    color: chartTheme.text,
    plugins: {
        legend: {
            labels: { color: chartTheme.text }
        }
    },
    scales: {
        x: {
            grid: { color: chartTheme.grid },
            ticks: { color: chartTheme.text }
        },
        y: {
            grid: { color: chartTheme.grid },
            ticks: { color: chartTheme.text }
        }
    }
};

export default function DashboardPage() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [models, setModels] = useState<ModelStats | null>(null);
    const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
    const [recent, setRecent] = useState<RecentDetection[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, modelsData, timelineData, recentData] = await Promise.all([
                    api.dashboard.stats(),
                    api.dashboard.models(),
                    api.dashboard.timeline(),
                    api.dashboard.recent(5)
                ]);

                setStats(statsData);
                setModels(modelsData);
                setTimeline(timelineData);
                setRecent(recentData);
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : "Failed to load dashboard data";
                setError(message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin glow-border" />
                    <p className="text-[var(--color-accent)] font-mono animate-pulse">Initializing Core Systems...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 glass-panel border-[var(--color-danger)]/50 rounded-2xl flex flex-col items-center justify-center text-center">
                <AlertTriangle className="w-12 h-12 text-[var(--color-danger)] mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">System Error</h2>
                <p className="text-slate-400">{error}</p>
            </div>
        );
    }

    // Prepare Chart Data
    const typeData = stats?.by_type || {};
    const attackTypesChartData = {
        labels: Object.keys(typeData),
        datasets: [
            {
                data: Object.values(typeData),
                backgroundColor: Object.keys(typeData).map(t =>
                    chartTheme.colors[t as keyof typeof chartTheme.colors] || '#00d4ff'
                ),
                borderWidth: 0,
                hoverOffset: 4
            }
        ]
    };

    const timelineChartData = {
        labels: timeline.map(t => t.date.split('-').slice(1).join('/')), // MM/DD
        datasets: [
            {
                label: 'Normal Traffic',
                data: timeline.map(t => t.normal),
                borderColor: chartTheme.colors.normal,
                backgroundColor: chartTheme.colors.normal + '40',
                fill: true,
                tension: 0.4
            },
            {
                label: 'Threats Detected',
                data: timeline.map(t => t.dos + t.probe + t.r2l + t.u2r),
                borderColor: chartTheme.colors.dos,
                backgroundColor: chartTheme.colors.dos + '40',
                fill: true,
                tension: 0.4
            }
        ]
    };

    const modelList = models?.models ?? [];
    const modelChartData = {
        labels: modelList.map(m => m.name.replace(/_/g, ' ')),
        datasets: [
            {
                label: 'Accuracy (%)',
                data: modelList.map(m => parseFloat((m.accuracy * 100).toFixed(2))),
                backgroundColor: 'rgba(0, 212, 255, 0.7)',
                borderRadius: 4
            }
        ]
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white glow-text">Command Center</h1>
                    <p className="text-slate-400">System overview and threat intelligence</p>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    {
                        title: "Total Scans",
                        value: stats?.total_scans.toLocaleString() ?? "0",
                        icon: Activity,
                        color: "text-[var(--color-accent)]",
                        bg: "bg-[var(--color-accent)]"
                    },
                    {
                        title: "Threats Detected",
                        value: stats?.threats_found.toLocaleString() ?? "0",
                        icon: ShieldAlert,
                        color: "text-[var(--color-danger)]",
                        bg: "bg-[var(--color-danger)]"
                    },
                    {
                        title: "Threat Rate",
                        value: `${stats?.threat_rate ?? 0}%`,
                        icon: AlertTriangle,
                        color: "text-[var(--color-warning)]",
                        bg: "bg-[var(--color-warning)]"
                    },
                    {
                        title: "Avg Confidence",
                        value: `${((stats?.avg_confidence ?? 0) * 100).toFixed(1)}%`,
                        icon: Crosshair,
                        color: "text-[var(--color-success)]",
                        bg: "bg-[var(--color-success)]"
                    }
                ].map((stat, i) => (
                    <div key={i} className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
                        <div className={`absolute -right-4 -top-4 w-24 h-24 ${stat.bg} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-slate-400 font-medium">{stat.title}</h3>
                            <div className={`p-2 rounded-lg bg-[#0a0e27]/50 ${stat.color}`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                        </div>
                        <p className={`text-3xl font-bold ${stat.color} glow-text`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Main Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Timeline Chart */}
                <div className="glass-panel p-6 rounded-2xl lg:col-span-2 flex flex-col">
                    <h3 className="text-lg font-semibold text-white mb-6">Detection Timeline (7 Days)</h3>
                    <div className="flex-1 min-h-[300px]">
                        <Line data={timelineChartData} options={commonOptions} />
                    </div>
                </div>

                {/* Attack Types Chart */}
                <div className="glass-panel p-6 rounded-2xl flex flex-col">
                    <h3 className="text-lg font-semibold text-white mb-6">Threat Distribution</h3>
                    <div className="flex-1 min-h-[300px] flex items-center justify-center">
                        {Object.keys(typeData).length > 0 ? (
                            <div className="w-full max-w-[250px] aspect-square">
                                <Doughnut
                                    data={attackTypesChartData}
                                    options={{
                                        ...commonOptions,
                                        scales: {},
                                        cutout: '70%'
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="text-center text-slate-500">
                                <ShieldAlert className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                <p>No detection data available</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Models Chart */}
                <div className="glass-panel p-6 rounded-2xl">
                    <h3 className="text-lg font-semibold text-white mb-6">Ensemble Model Accuracy</h3>
                    <div className="h-[250px]">
                        <Bar data={modelChartData} options={commonOptions} />
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="glass-panel p-6 rounded-2xl flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-white">Recent Detections</h3>
                    </div>
                    <div className="flex-1 overflow-auto rounded-lg border border-[var(--color-border)] bg-[#0a0e27]/30">
                        <table className="w-full text-sm text-left text-slate-400">
                            <thead className="text-xs uppercase bg-[#0a0e27]/80 text-slate-300">
                                <tr>
                                    <th className="px-4 py-3">Time</th>
                                    <th className="px-4 py-3">Source IP</th>
                                    <th className="px-4 py-3">Verdict</th>
                                    <th className="px-4 py-3">Confidence</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recent.length > 0 ? (
                                    recent.map((log) => (
                                        <tr key={log.id} className="border-b border-[var(--color-border)] hover:bg-white/5 transition-colors">
                                            <td className="px-4 py-3 font-mono text-xs">
                                                {new Date(log.timestamp).toLocaleTimeString()}
                                            </td>
                                            <td className="px-4 py-3 font-mono">{log.src_ip}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${log.is_threat
                                                        ? "bg-[var(--color-danger)]/20 text-[var(--color-danger)] border border-[var(--color-danger)]/30"
                                                        : "bg-[var(--color-success)]/20 text-[var(--color-success)] border border-[var(--color-success)]/30"
                                                    }`}>
                                                    {log.prediction.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">{(log.confidence * 100).toFixed(1)}%</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                                            No recent activity recorded
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
