import React, { useState } from 'react';
import { Settings, Database, Users, ShieldAlert, RefreshCcw } from 'lucide-react';
import { router } from '@inertiajs/react';

export default function DevManipulationMenu() {
    const [isOpen, setIsOpen] = useState(false);

    const handleSystemReset = () => {
        if (confirm('DEV: Re-seed entire database?')) {
            router.post(route('admin.reset-db'), {}, {
                onStart: () => setIsOpen(false)
            });
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[999]">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 group border-4 border-indigo-400/20"
                title="System Manipulation"
            >
                <Settings className={`w-6 h-6 transition-transform duration-500 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute bottom-16 right-0 w-64 glass-card p-4 animate-in fade-in slide-in-from-bottom-5 duration-300">
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                        <ShieldAlert className="w-4 h-4 text-pink-500" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">Manipulation Tools</span>
                    </div>

                    <div className="space-y-2">
                        <button
                            onClick={handleSystemReset}
                            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors text-sm text-left"
                        >
                            <Database className="w-4 h-4 text-indigo-400" />
                            <span>Full System Re-seed</span>
                        </button>

                        <div className="pt-2 mt-2 border-t border-white/5">
                            <p className="text-[10px] text-slate-500 mb-2 uppercase font-bold tracking-tight">Quick Login (Local)</p>
                            <div className="grid grid-cols-2 gap-2">
                                <QuickLoginBtn role="Admin" email="admin@eventify.com" />
                                <QuickLoginBtn role="Organizer" email="organizer@eventify.com" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const QuickLoginBtn = ({ role, email }) => {
    const handleLogin = () => {
        router.post(route('login'), {
            email,
            password: 'password'
        });
    };

    return (
        <button
            onClick={handleLogin}
            className="p-1 px-2 rounded-md bg-white/5 hover:bg-white/10 text-[10px] text-slate-400 border border-white/5 transition-colors"
        >
            {role}
        </button>
    );
};
