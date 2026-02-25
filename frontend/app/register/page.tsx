"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import Link from "next/link";
import { Shield, Lock, User as UserIcon, AlertCircle, Mail, UserPlus } from "lucide-react";

export default function RegisterPage() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (username.trim().length < 3) {
            setError("Username must be at least 3 characters.");
            return;
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            setError("Username can only contain letters, numbers, and underscores.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }
        if (password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await register({
                username,
                email,
                password,
                full_name: fullName
            });
            // Redirect handled by auth context
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to register. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 py-12">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-[var(--color-background)] fixed">
                <div className="absolute top-1/4 right-[20%] w-[500px] h-[500px] bg-[var(--color-accent)]/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[10%] left-[10%] w-[400px] h-[400px] bg-[var(--color-success)]/10 rounded-full blur-[100px]" />
            </div>

            <div className="glass-panel w-full max-w-lg p-8 rounded-2xl relative overflow-hidden">
                {/* Top accent line */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--color-success)] to-[var(--color-accent)]" />

                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-full bg-[var(--color-surface)] flex items-center justify-center mb-4 glow-border border border-[var(--color-border)]">
                        <UserPlus className="w-8 h-8 text-[var(--color-accent)]" />
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight glow-text">New Operative</h1>
                    <p className="text-slate-400 text-sm mt-2 text-center">
                        Register for IDS access clearance
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-lg bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/30 flex items-start text-[var(--color-danger)] animate-in fade-in slide-in-from-top-2">
                        <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="username">
                                Username
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <UserIcon className="h-4 w-4 text-slate-500" />
                                </div>
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500 text-sm"
                                    placeholder="agent_smith"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="fullName">
                                Full Name
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Shield className="h-4 w-4 text-slate-500" />
                                </div>
                                <input
                                    id="fullName"
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500 text-sm"
                                    placeholder="John Smith"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="email">
                            Email Address
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-4 w-4 text-slate-500" />
                            </div>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500 text-sm"
                                placeholder="operative@ids.local"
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
                                <Lock className="h-4 w-4 text-slate-500" />
                            </div>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500 text-sm"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="confirmPassword">
                            Confirm Password
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-4 w-4 text-slate-500" />
                            </div>
                            <input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-[#0a0e27]/80 border border-[var(--color-border)] rounded-lg focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent outline-none transition-all text-white placeholder-slate-500 text-sm"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 px-4 bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-[#0a0e27] font-semibold rounded-lg shadow-[0_0_15px_rgba(0,212,255,0.4)] transition-all flex items-center justify-center disabled:opacity-70 mt-6 group"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-[#0a0e27] border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <span className="flex items-center">
                                Initialize Clearance
                                <UserPlus className="w-4 h-4 ml-2 group-hover:scale-110 transition-transform" />
                            </span>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-[var(--color-border)] pt-6">
                    <p className="text-sm text-slate-400">
                        Already have clearance?{" "}
                        <Link href="/login" className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] font-medium transition-colors">
                            Return to login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
