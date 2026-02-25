"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
    LayoutDashboard,
    ShieldAlert,
    History,
    Settings,
    LogOut,
    Shield,
    Menu,
    X
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Network Scan", href: "/scan", icon: ShieldAlert },
    { name: "Detection Logs", href: "/history", icon: History },
    { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Mobile Toggle */}
            <button
                className="md:hidden fixed top-4 right-4 z-50 p-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-accent)]"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X /> : <Menu />}
            </button>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Assembly */}
            <aside className={`
        fixed top-0 left-0 h-screen w-64 bg-[var(--color-surface)] border-r border-[var(--color-border)] 
        z-40 flex flex-col transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
                {/* Brand */}
                <div className="h-20 flex items-center px-6 border-b border-[var(--color-border)] shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[var(--color-accent)]/10 rounded-lg border border-[var(--color-accent)]/30 glow-border">
                            <Shield className="w-6 h-6 text-[var(--color-accent)]" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-white tracking-wide glow-text">IDS Core</h1>
                            <p className="text-xs text-[var(--color-accent)] uppercase tracking-wider font-mono">Defense Network</p>
                        </div>
                    </div>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname?.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                  ${isActive
                                        ? "bg-[var(--color-accent)]/10 text-[var(--color-accent)] border border-[var(--color-accent)]/30 shadow-[inset_0_0_10px_rgba(0,212,255,0.1)] glow-border"
                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                    }
                `}
                            >
                                <item.icon className={`w-5 h-5 ${isActive ? "text-[var(--color-accent)]" : "group-hover:text-white"}`} />
                                <span className="font-medium">{item.name}</span>
                                {isActive && (
                                    <div className="ml-auto w-1.5 h-4 rounded-full bg-[var(--color-accent)] shadow-[0_0_5px_var(--color-accent)]" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Card */}
                <div className="shrink-0 p-4 border-t border-[var(--color-border)]">
                    <div className="glass-panel p-4 rounded-xl flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-success)] flex items-center justify-center font-bold text-[#0a0e27] uppercase shrink-0">
                                {user?.username ? user.username.substring(0, 2) : "OP"}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white truncate">{user?.full_name || user?.username}</p>
                                <p className="text-xs text-slate-400 truncate font-mono">Lv. {user?.id} Clearance</p>
                            </div>
                        </div>
                        <button
                            onClick={() => logout()}
                            className="mt-1 flex items-center justify-center gap-2 w-full py-2 px-3 bg-red-500/10 text-[var(--color-danger)] hover:bg-red-500/20 rounded-lg text-sm font-medium transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Disconnect
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
