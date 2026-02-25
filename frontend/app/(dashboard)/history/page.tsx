"use client";

import { useEffect, useState } from "react";
import { api, DetectionLog } from "@/lib/api";
import {
    Filter,
    Trash2,
    ChevronLeft,
    ChevronRight,
    ShieldAlert,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

export default function HistoryPage() {
    const [logs, setLogs] = useState<DetectionLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Pagination & Filters
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [filterType, setFilterType] = useState<string>("");

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const data = await api.history.getPaginated(page, 20, filterType || undefined);
            setLogs(data.items);
            setTotalPages(data.total_pages);
            setTotalCount(data.total);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load detection history");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page, filterType]);

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to permanently delete this log entry?")) return;

        try {
            await api.history.delete(id);
            fetchHistory(); // Refresh
        } catch (err: unknown) {
            alert("Failed to delete log: " + (err instanceof Error ? err.message : "Unknown error"));
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white glow-text">Detection Logs</h1>
                    <p className="text-slate-400">Historical network traffic analysis records</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <select
                            value={filterType}
                            onChange={(e) => {
                                setFilterType(e.target.value);
                                setPage(1); // Reset to page 1 on filter
                            }}
                            className="pl-9 pr-4 py-2 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm text-white focus:ring-2 focus:ring-[var(--color-accent)] outline-none appearance-none cursor-pointer hover:border-slate-600 transition-colors"
                        >
                            <option value="">All Traffic Types</option>
                            <option value="normal">Normal Traffic</option>
                            <option value="dos">DoS Attacks</option>
                            <option value="probe">Probe Attacks</option>
                            <option value="r2l">R2L Attacks</option>
                            <option value="u2r">U2R Attacks</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="glass-panel overflow-hidden rounded-2xl flex flex-col">
                {error ? (
                    <div className="p-8 text-center text-[var(--color-danger)] flex items-center justify-center flex-col">
                        <AlertCircle className="w-12 h-12 mb-4" />
                        <p>{error}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs uppercase bg-[#0a0e27]/80 text-slate-400 border-b border-[var(--color-border)]">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Timestamp</th>
                                    <th className="px-6 py-4 font-semibold">Source IP</th>
                                    <th className="px-6 py-4 font-semibold">Destination IP</th>
                                    <th className="px-6 py-4 font-semibold">Verdict</th>
                                    <th className="px-6 py-4 font-semibold text-right">Confidence</th>
                                    <th className="px-6 py-4 font-semibold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--color-border)] relative">
                                {loading && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                            <div className="flex items-center justify-center gap-3">
                                                <div className="w-5 h-5 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin"></div>
                                                Fetching records...
                                            </div>
                                        </td>
                                    </tr>
                                )}

                                {!loading && logs.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                            No matching records found.
                                        </td>
                                    </tr>
                                )}

                                {!loading && logs.map((log) => {
                                    const isThreat = log.prediction !== "normal";
                                    return (
                                        <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="px-6 py-4 font-mono text-xs whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                                                    <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-mono">{log.src_ip}</td>
                                            <td className="px-6 py-4 font-mono text-slate-500">{log.dst_ip}</td>
                                            <td className="px-6 py-4">
                                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold uppercase tracking-wider shadow-sm ${isThreat
                                                        ? "bg-[var(--color-danger)]/10 text-[var(--color-danger)] border-[var(--color-danger)]/30 glow-border-danger"
                                                        : "bg-[var(--color-success)]/10 text-[var(--color-success)] border-[var(--color-success)]/30"
                                                    }`}>
                                                    {isThreat ? <ShieldAlert className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                                                    {log.prediction}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="font-bold">{(log.confidence * 100).toFixed(1)}</span>
                                                <span className="text-slate-500">%</span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => handleDelete(log.id)}
                                                    className="p-2 ml-auto text-slate-500 hover:text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                                                    title="Delete Record"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination Footer */}
                <div className="p-4 border-t border-[var(--color-border)] bg-[#0a0e27]/50 flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                        Showing <span className="font-medium text-white">{logs.length}</span> of <span className="font-medium text-white">{totalCount}</span> records
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1 || loading}
                            className="p-1.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)] text-slate-300 hover:text-white hover:border-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <span className="text-sm text-slate-400 px-2 font-mono">
                            {page} / {Math.max(1, totalPages)}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page >= totalPages || loading}
                            className="p-1.5 rounded bg-[var(--color-surface)] border border-[var(--color-border)] text-slate-300 hover:text-white hover:border-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
