"use client";

import { useAuth } from "@/lib/auth";
import {
    User as UserIcon,
    Mail,
    ShieldCheck,
    Calendar,
    Lock,
    Monitor
} from "lucide-react";

export default function SettingsPage() {
    const { user } = useAuth();

    return (
        <div className="space-y-8 max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-white glow-text">Operative Profile</h1>
                <p className="text-slate-400">Manage your clearance level and system preferences</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Profile Card */}
                <div className="md:col-span-2 space-y-6">
                    <div className="glass-panel p-6 rounded-2xl">
                        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                            <UserIcon className="w-5 h-5 text-[var(--color-accent)]" />
                            Identity Information
                        </h3>

                        <div className="space-y-6">
                            <div className="flex items-center gap-6 pb-6 border-b border-[var(--color-border)]">
                                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-success)] flex items-center justify-center font-bold text-3xl text-[#0a0e27] uppercase glow-border">
                                    {user?.username ? user.username.substring(0, 2) : "OP"}
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white">{user?.full_name || user?.username}</h4>
                                    <p className="text-sm text-[var(--color-accent)] font-mono mt-1">Clearance Level {user?.id} Active</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Username</label>
                                    <div className="flex items-center gap-3 text-white bg-[#0a0e27]/50 px-4 py-2.5 rounded border border-[var(--color-border)] cursor-not-allowed opacity-80">
                                        <UserIcon className="w-4 h-4 text-slate-400" />
                                        <span className="font-mono">{user?.username}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Email Address</label>
                                    <div className="flex items-center gap-3 text-white bg-[#0a0e27]/50 px-4 py-2.5 rounded border border-[var(--color-border)] cursor-not-allowed opacity-80">
                                        <Mail className="w-4 h-4 text-slate-400" />
                                        <span>{user?.email}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Member Since</label>
                                    <div className="flex items-center gap-3 text-white bg-[#0a0e27]/50 px-4 py-2.5 rounded border border-[var(--color-border)] cursor-not-allowed opacity-80">
                                        <Calendar className="w-4 h-4 text-slate-400" />
                                        <span>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Status</label>
                                    <div className="flex items-center gap-3 text-[var(--color-success)] bg-[#0a0e27]/50 px-4 py-2.5 rounded border border-[var(--color-border)] cursor-not-allowed opacity-80">
                                        <ShieldCheck className="w-4 h-4" />
                                        <span className="font-semibold uppercase tracking-wider">Active & Verified</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-warning)]/5 rounded-bl-full transition-transform group-hover:scale-110" />
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Lock className="w-5 h-5 text-[var(--color-warning)]" />
                            Security Settings
                        </h3>
                        <p className="text-sm text-slate-400 mb-4 max-w-lg">
                            Password updates and two-factor authentication require intervention from the Central Command administrator.
                        </p>
                        <button disabled className="px-4 py-2 bg-white/5 border border-white/10 text-slate-400 rounded-lg font-medium cursor-not-allowed opacity-60">
                            Change Password Restricted
                        </button>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="glass-panel p-6 rounded-2xl">
                        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                            <Monitor className="w-4 h-4 text-[var(--color-accent)]" />
                            System Info
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                                <span className="text-slate-500">ML Backend</span>
                                <span className="text-[var(--color-success)] font-medium flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
                                    Online
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                                <span className="text-slate-500">API Version</span>
                                <span className="text-white font-mono">1.0.0</span>
                            </div>
                            <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                                <span className="text-slate-500">Ensemble Models</span>
                                <span className="text-white font-mono">RF, DT, GB</span>
                            </div>
                            <div className="flex justify-between items-center text-sm pt-1">
                                <span className="text-slate-500">Training Dataset</span>
                                <span className="text-white font-mono">KDD-1999</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
