import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Zap, Search, Bell, Menu, X, User, LogOut, LayoutGrid, Send, Settings } from 'lucide-react';
import ApplicationLogo from './ApplicationLogo';
import Dropdown from './Dropdown';

export default function Navbar({ isPublic = false }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 w-full z-[100] px-3 md:px-8 py-4 md:py-6 pointer-events-none">
            <div className="max-w-7xl mx-auto flex items-center justify-between backdrop-blur-3xl bg-slate-900/50 border border-purple-500/20 px-4 md:px-8 py-3 rounded-2xl md:rounded-[2.5rem] shadow-2xl shadow-purple-500/10 pointer-events-auto hover:border-purple-500/30 transition-all duration-300">
                <div className="flex items-center gap-10">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-9 h-9 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                            <ApplicationLogo className="w-full h-full" />
                        </div>
                        <span className="text-xl font-bold tracking-tighter text-white hidden sm:block">Eventify</span>
                    </Link>

                    {/* Desktop Links */}
                    <div className="hidden lg:flex items-center gap-1">
                        {!isPublic && user && (
                            <>
                                <NavLink href={route('dashboard')} active={route().current('dashboard')}>
                                    Tableau de bord
                                </NavLink>
                                <NavLink href={route('home')} active={route().current('home')}>
                                    Découvrir
                                </NavLink>
                                <NavLink href={route('messages.index')} active={route().current('messages.index')}>
                                    Messages
                                </NavLink>
                            </>
                        )}
                        {isPublic && (
                            <>
                                <NavLink href="/discover">Découvrir</NavLink>
                                <a href="#features" className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/5 transition-all">Services</a>
                                <a href="#upcoming" className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/5 transition-all">Agenda</a>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4 md:gap-6">
                    {user ? (
                        <>
                            <div className="hidden sm:flex items-center gap-4">
                                <Link href="/notifications" className="p-2 text-white/40 hover:text-white transition-colors relative group">
                                    <Bell className="w-5 h-5 transition-transform" />
                                    {auth.unread_notifications_count > 0 && (
                                        <span className="absolute top-2 right-2 flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-500 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                                        </span>
                                    )}
                                </Link>
                                <div className="h-4 w-px bg-white/10 mx-2" />
                            </div>

                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button className="flex items-center gap-3 p-1 rounded-full hover:bg-white/5 transition-all outline-none border border-transparent hover:border-white/10">
                                        <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center font-bold text-white text-xs shadow-lg shadow-purple-500/20 transition-all">
                                            {user.name.charAt(0)}
                                        </div>
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content align="right" contentClasses="p-2 mt-4 bg-slate-900/80 border border-purple-500/20 shadow-3xl shadow-purple-500/10 rounded-2xl w-64 overflow-hidden backdrop-blur-xl">
                                    <div className="px-4 py-3 border-b border-white/5 mb-1 bg-white/5 rounded-xl">
                                        <p className="text-xs font-bold text-white tracking-tight">{user.name}</p>
                                        <p className="text-[10px] text-slate-500 font-medium mt-1 flex items-center gap-2">
                                            {user.role?.name || 'Membre'}
                                        </p>
                                    </div>
                                    <Dropdown.Link href={route('dashboard')} className="flex items-center gap-3 text-xs font-bold px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-slate-400 hover:text-white">
                                        <LayoutGrid className="w-4 h-4 opacity-50" /> Tableau de bord
                                    </Dropdown.Link>
                                    <Dropdown.Link href={route('profile.edit')} className="flex items-center gap-3 text-xs font-bold px-4 py-3 rounded-xl hover:bg-white/5 transition-all text-slate-400 hover:text-white">
                                        <User className="w-4 h-4 opacity-50" /> Mon Profil
                                    </Dropdown.Link>
                                    <div className="h-px bg-white/5 my-1 mx-2" />
                                    <Dropdown.Link href={route('logout')} method="post" as="button" className="flex items-center gap-3 text-xs font-bold px-4 py-3 rounded-xl text-red-500/60 hover:text-red-500 hover:bg-red-500/5 transition-all w-full text-left">
                                        <LogOut className="w-4 h-4 opacity-50" /> Déconnexion
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </>
                    ) : (
                        <div className="flex items-center gap-2 md:gap-5">
                            <Link href={route('login')} className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors px-4 py-2">Connexion</Link>
                            <Link href={route('register')} className="bg-gradient-to-r from-purple-600 to-cyan-500 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:from-purple-500 hover:to-cyan-400 active:scale-95 transition-all shadow-lg shadow-purple-500/20">
                                S'inscrire
                            </Link>
                        </div>
                    )}

                    {/* Mobile menu toggle */}
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden p-2 text-white/60 hover:text-white transition-colors">
                        {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="lg:hidden absolute top-full left-0 w-full px-6 pt-4 animate-in slide-in-from-top-5 duration-300">
                    <div className="bg-card/95 backdrop-blur-2xl border border-border/50 rounded-3xl p-6 shadow-2xl space-y-4">
                        {!isPublic && user && (
                            <>
                                <MobileNavLink href={route('dashboard')}>Dashboard</MobileNavLink>
                                <MobileNavLink href={route('home')}>Discover</MobileNavLink>
                                <MobileNavLink href={route('messages.index')}>Signals</MobileNavLink>
                            </>
                        )}
                        {isPublic && (
                            <>
                                <MobileNavLink href={route('events.index')}>Events</MobileNavLink>
                                <MobileNavLink href="#features">Features</MobileNavLink>
                                <MobileNavLink href="#vision">Vision</MobileNavLink>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}

function NavLink({ href, active, children }) {
    return (
        <Link
            href={href}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${active
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
        >
            <span className="flex items-center">{children}</span>
        </Link>
    );
}

function MobileNavLink({ href, children }) {
    return (
        <Link
            href={href}
            className="block w-full text-center py-4 text-xs font-bold uppercase tracking-widest text-white hover:bg-purple-600/20 rounded-xl transition-all"
        >
            {children}
        </Link>
    );
}
