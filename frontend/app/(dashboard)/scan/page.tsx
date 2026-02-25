"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import {
    ShieldAlert,
    Activity,
    Upload,
    Play,
    AlertTriangle,
    CheckCircle2,
    Server,
    Zap,
    Target
} from "lucide-react";

const PRESETS = {
    normal: {
        duration: 0,
        protocol_type: "tcp",
        service: "http",
        flag: "SF",
        src_bytes: 239,
        dst_bytes: 486,
        src_ip: "192.168.1.10",
        dst_ip: "10.0.0.5"
    },
    dos: {
        duration: 0,
        protocol_type: "tcp",
        service: "http",
        flag: "S0",
        src_bytes: 0,
        dst_bytes: 0,
        src_ip: "10.0.0.99",
        dst_ip: "192.168.1.50"
    },
    probe: {
        duration: 1,
        protocol_type: "tcp",
        service: "private",
        flag: "REJ",
        src_bytes: 0,
        dst_bytes: 0,
        src_ip: "172.16.0.4",
        dst_ip: "192.168.1.255"
    }
};

export default function ScanPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("manual");

    const [formData, setFormData] = useState(PRESETS.normal);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: ["duration", "src_bytes", "dst_bytes"].includes(name) ? parseInt(value) || 0 : value
        }));
    };

    const loadPreset = (type: keyof typeof PRESETS) => {
        setFormData(PRESETS[type]);
        setResult(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResult(null);

        try {
            // Fill the rest of the 41 features with 0s automatically handled by backend defaults
            const res = await api.predict.single(formData);
            setResult(res);
        } catch (err: any) {
            setError(err.message || "Failed to run scan");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white glow-text">Network Scan</h1>
                    <p className="text-slate-400">Analyze traffic patterns for intrusion signatures</p>
                </div>
            </div>

            <div className="flex gap-4 border-b border-[var(--color-border)]">
                <button
                    onClick={() => setActiveTab("manual")}
                    className={`pb-3 px-2 font-medium transition-colors border-b-2 ${activeTab === "manual"
                            ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                            : "border-transparent text-slate-400 hover:text-white"
                        }`}
                >
                    Manual Entry
                </button>
                <button
                    onClick={() => setActiveTab("batch")}
                    className={`pb-3 px-2 font-medium transition-colors border-b-2 ${activeTab === "batch"
                            ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                            : "border-transparent text-slate-400 hover:text-white"
                        }`}
                >
                    Batch Analysis (CSV)
                </button>
            </div>

            {activeTab === "manual" ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Input Form */}
                    <div className="glass-panel p-6 rounded-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                <Target className="w-5 h-5 text-[var(--color-accent)]" />
                                Traffic Features
                            </h3>
                            <div className="flex gap-2">
                                <button onClick={() => loadPreset('normal')} className="px-2 py-1 text-xs font-semibold rounded bg-[var(--color-success)]/20 text-[var(--color-success)] border border-[var(--color-success)]/30 hover:bg-[var(--color-success)]/30 transition-colors">Normal</button>
                                <button onClick={() => loadPreset('dos')} className="px-2 py-1 text-xs font-semibold rounded bg-[var(--color-danger)]/20 text-[var(--color-danger)] border border-[var(--color-danger)]/30 hover:bg-[var(--color-danger)]/30 transition-colors">DoS</button>
                                <button onClick={() => loadPreset('probe')} className="px-2 py-1 text-xs font-semibold rounded bg-[var(--color-warning)]/20 text-[var(--color-warning)] border border-[var(--color-warning)]/30 hover:bg-[var(--color-warning)]/30 transition-colors">Probe</button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Source IP</label>
                                    <input type="text" name="src_ip" value={formData.src_ip} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Destination IP</label>
                                    <input type="text" name="dst_ip" value={formData.dst_ip} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Protocol Type</label>
                                    <select name="protocol_type" value={formData.protocol_type} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]">
                                        <option value="tcp">TCP</option>
                                        <option value="udp">UDP</option>
                                        <option value="icmp">ICMP</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Service</label>
                                    <input type="text" name="service" value={formData.service} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Flag</label>
                                    <input type="text" name="flag" value={formData.flag} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Duration (ms)</label>
                                    <input type="number" name="duration" value={formData.duration} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Source Bytes</label>
                                    <input type="number" name="src_bytes" value={formData.src_bytes} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Dest Bytes</label>
                                    <input type="number" name="dst_bytes" value={formData.dst_bytes} onChange={handleInputChange} className="w-full bg-[#0a0e27]/50 border border-[var(--color-border)] rounded px-3 py-2 text-white focus:outline-none focus:border-[var(--color-accent)]" />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[#0a0e27] font-bold rounded-lg transition-all flex items-center justify-center gap-2 glow-border disabled:opacity-70"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-[#0a0e27] border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <Play className="w-5 h-5 fill-current" />
                                            Execute Analysis
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Results Display */}
                    <div className="flex flex-col gap-6">
                        {!result && !error && !loading && (
                            <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col items-center justify-center text-slate-500 border-dashed border-2 border-[var(--color-border)]">
                                <Activity className="w-16 h-16 mb-4 opacity-20" />
                                <p>Awaiting analysis parameters...</p>
                            </div>
                        )}

                        {loading && (
                            <div className="glass-panel p-6 rounded-2xl flex-1 flex flex-col items-center justify-center">
                                <div className="w-20 h-20 border-4 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin glow-border mb-4" />
                                <p className="text-[var(--color-accent)] animate-pulse font-mono tracking-widest uppercase">Processing Through Ensemble Models</p>
                            </div>
                        )}

                        {error && (
                            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center border-[var(--color-danger)]/50 bg-[var(--color-danger)]/5">
                                <AlertTriangle className="w-12 h-12 text-[var(--color-danger)] mb-4" />
                                <p className="text-[var(--color-danger)]">{error}</p>
                            </div>
                        )}

                        {result && (
                            <div className={`glass-panel p-6 rounded-2xl border flex flex-col shadow-[0_0_30px_rgba(0,0,0,0.5)] animate-in slide-in-from-right-8 duration-500 ${result.is_threat ? 'border-[var(--color-danger)]/50' : 'border-[var(--color-success)]/50'
                                }`}>
                                <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
                                    <div>
                                        <h3 className="text-slate-400 font-medium text-sm tracking-wider uppercase mb-1">Verdict</h3>
                                        <div className="flex items-center gap-3">
                                            {result.is_threat ? (
                                                <ShieldAlert className="w-8 h-8 text-[var(--color-danger)]" />
                                            ) : (
                                                <CheckCircle2 className="w-8 h-8 text-[var(--color-success)]" />
                                            )}
                                            <span className={`text-4xl font-bold uppercase tracking-wider glow-text ${result.is_threat ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'
                                                }`}>
                                                {result.prediction}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <h3 className="text-slate-400 font-medium text-sm tracking-wider uppercase mb-1">Confidence</h3>
                                        <span className="text-3xl font-bold text-white">
                                            {(result.confidence * 100).toFixed(1)}<span className="text-xl text-slate-500">%</span>
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                                            <Server className="w-4 h-4 text-[var(--color-accent)]" />
                                            Model Votes
                                        </h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {Object.entries(result.model_votes).map(([model, vote]: [string, any]) => (
                                                <div key={model} className="bg-[#0a0e27]/50 rounded py-2 px-3 border border-white/5 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 truncate">{model}</div>
                                                    <div className={`font-bold text-sm uppercase ${vote !== 'normal' ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}`}>
                                                        {vote}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                                            <Zap className="w-4 h-4 text-[var(--color-accent)]" />
                                            Key Features Detected
                                        </h4>
                                        <div className="space-y-2">
                                            {result.top_features.map((feat: any, idx: number) => (
                                                <div key={idx} className="flex items-center justify-between text-sm bg-white/5 rounded px-3 py-2">
                                                    <span className="font-mono text-slate-300">{feat.feature}</span>
                                                    <span className="text-slate-500 font-mono">weight: {(feat.importance * 100).toFixed(1)}%</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center border-dashed border-2 border-[var(--color-border)]">
                    <Upload className="w-16 h-16 text-[var(--color-accent)] mb-6 opacity-80" />
                    <h3 className="text-xl font-bold text-white mb-2">Upload Batch File</h3>
                    <p className="text-slate-400 text-center max-w-md mb-8">
                        Upload a CSV containing network traffic records to run through the ensemble threat detection system simultaneously.
                    </p>
                    <button className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg border border-white/20 transition-all flex items-center gap-2">
                        Select CSV File
                    </button>
                    <p className="text-xs text-slate-500 mt-4 font-mono uppercase tracking-wider">MAX 100 ROWS PER BATCH</p>
                </div>
            )}
        </div>
    );
}
