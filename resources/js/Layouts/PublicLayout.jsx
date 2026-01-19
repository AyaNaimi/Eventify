import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Toast from '@/Components/Toast';
import DevManipulationMenu from '@/Components/DevManipulationMenu';
import { Menu, X, User, Zap, Globe, Shield } from 'lucide-react';

export default function PublicLayout({ children }) {
    const { auth } = usePage().props;
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="min-h-screen">
            <Toast />
            <nav className="glass-premium mb-0 sticky top-0 md:top-4 mx-0 md:mx-4 z-50 md:mt-4 md:rounded-2xl border-x-0 md:border-x rounded-none">
                <div className="px-4">
                    <div className="flex h-16 justify-between items-center">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="h-9 w-9 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:rotate-12 transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                                <ApplicationLogo className="h-6 w-auto fill-current text-indigo-400 drop-shadow-[0_0_5px_rgba(99,102,241,0.8)]" />
                            </div>
                            <span className="text-xl font-black text-white tracking-tighter uppercase italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">Eventify</span>
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-8">
                            <Link href={route('home')} className="text-slate-300 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
                                Explore Pulse
                            </Link>

                            {auth.user ? (
                                <Link href={route('dashboard')} className="btn-premium py-2 px-6 text-[10px]">
                                    Enter Nexus
                                </Link>
                            ) : (
                                <div className="flex items-center gap-6">
                                    <Link href={route('login')} className="text-slate-300 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
                                        Login
                                    </Link>
                                    <Link href={route('register')} className="btn-premium py-2 px-6 text-[10px]">
                                        Sign Up
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Mobile Menu Toggle */}
                        <div className="md:hidden">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="p-2 text-slate-300 hover:text-white transition-colors"
                            >
                                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation Dropdown */}
                {isMenuOpen && (
                    <div className="md:hidden border-t border-white/5 bg-midnight-950/95 backdrop-blur-xl animate-in fade-in slide-in-from-top-4 duration-300 rounded-b-2xl">
                        <div className="px-4 py-8 space-y-6">
                            <Link
                                href={route('home')}
                                className="flex items-center gap-3 text-slate-300 font-black text-xs uppercase tracking-widest"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                <Globe className="w-4 h-4 text-indigo-500" /> Explore Pulse
                            </Link>

                            <hr className="border-white/5" />

                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="flex items-center gap-3 text-white font-black text-xs uppercase tracking-widest bg-indigo-600/20 p-4 rounded-2xl border border-indigo-500/20"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <Shield className="w-4 h-4 text-indigo-400" /> Enter Nexus
                                </Link>
                            ) : (
                                <div className="space-y-4">
                                    <Link
                                        href={route('login')}
                                        className="block text-slate-300 font-black text-xs uppercase tracking-widest text-center py-4 bg-white/5 rounded-2xl border border-white/5"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Inbound Login
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="block text-white font-black text-xs uppercase tracking-widest text-center py-4 bg-indigo-600 rounded-2xl shadow-[0_10px_20px_rgba(79,70,229,0.3)]"
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        Initialize Account
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </nav>

            <main>
                {children}
            </main>

            <footer className="bg-midnight-950/50 border-t border-white/5 py-12 mt-20 relative overflow-hidden backdrop-blur-sm">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full" />
                <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
                    <div className="flex items-center justify-center gap-2 mb-6 opacity-50">
                        <ApplicationLogo className="h-5 w-auto fill-current text-white" />
                        <span className="text-xs font-black text-white uppercase tracking-[0.4em]">Eventify</span>
                    </div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest opacity-60">
                        © 2026 Eventify Protocol. Secured by Encryption. All Rights Reserved.
                    </p>
                </div>
            </footer>
            <DevManipulationMenu />
        </div>
    );
}

