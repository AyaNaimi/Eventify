import React from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function Guest({ children }) {
    return (
        <div className="min-h-screen flex flex-col sm:justify-center items-center pt-6 sm:pt-0 bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-foreground relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

            <div className="mb-8 relative z-10">
                <Link href="/" className="flex flex-col items-center gap-3">
                    <div className="p-3 bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl shadow-lg shadow-purple-500/20">
                        <ApplicationLogo className="w-12 h-12 text-white" />
                    </div>
                    <span className="text-4xl font-black tracking-tight bg-gradient-to-r from-purple-400 via-purple-500 to-cyan-400 bg-clip-text text-transparent">Eventify</span>
                </Link>
            </div>

            <div className="w-full sm:max-w-md px-10 py-12 bg-slate-900/50 backdrop-blur-xl border border-purple-500/20 shadow-2xl shadow-purple-500/10 overflow-hidden sm:rounded-[2rem] relative z-10 hover:border-purple-500/40 transition-all duration-300">
                {children}
            </div>
        </div>
    );
}
