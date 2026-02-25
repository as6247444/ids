"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { Shield, Lock, User as UserIcon, AlertCircle } from "lucide-react";

export default function LoginPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login({ username, password });
            // Redirect handled by auth context
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to login. Please check your credentials.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-[var(--color-background)]">
                <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-[var(--color-accent)]/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-[var(--color-success)]/10 rounded-full blur-[100px]" />
            </div>

            <div className="glass-panel w-full max-w-md p-8 rounded-2xl relative overflow-hidden">
                {/* Top accent line */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-success)]" />

                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-full bg-[var(--color-surface)] flex items-center justify-center mb-4 glow-border border border-[var(--color-border)]">
                        <Shield className="w-8 h-8 text-[var(--color-accent)]" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight glow-text">IDS Portal</h1>
                    <p className="text-slate-400 text-sm mt-2 text-center">
                        Intrusion Detection System Access
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-lg bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 flex items-start text-[var(--color-danger)] animate-in fade-in slide-in-from-top-2">
                        <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="username">
                            Username
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <UserIcon className="h-5 w-5 text-slate-500" />
                            </div>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500"
                                placeholder="Enter username"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="password">
                            Password
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-slate-500" />
                            </div>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 px-4 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[#0a0e27] font-semibold rounded-lg shadow-[0_0_15px_rgba(0,212,255,0.4)] transition-all flex items-center justify-center disabled:opacity-70 mt-4 group"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-[#0a0e27] border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <span className="flex items-center">
                                Authenticate
                                <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-[var(--color-border)] pt-6">
                    <p className="text-sm text-slate-400">
                        Don't have clearance?{" "}
                        <Link href="/register" className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] font-medium transition-colors">
                            Request access
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
