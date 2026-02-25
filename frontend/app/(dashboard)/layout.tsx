"use client";

import { ProtectedRoute } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-[var(--color-background)]">
                {/* Background global effects */}
                <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                    <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-[var(--color-accent)]/5 rounded-full blur-[150px] translate-x-1/4 -translate-y-1/4" />
                    <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-[#2ecc71]/5 rounded-full blur-[150px] -translate-x-1/4 translate-y-1/4" />
                </div>

                <Sidebar />

                {/* Main Content */}
                <div className="md:pl-64 flex flex-col min-h-screen transition-all">
                    <main className="flex-1 p-4 md:p-8 w-full max-w-[1400px] mx-auto overflow-x-hidden">
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}
