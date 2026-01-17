import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Toast from '@/Components/Toast';
import DevManipulationMenu from '@/Components/DevManipulationMenu';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    return (
        <div className="min-h-screen">
            {/* Experience Progress Bar */}
            <div className="fixed top-0 left-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 z-[100] transition-all duration-300" style={{ width: '100%' }} />

            <Toast />
            <nav className="bg-slate-900/50 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link href="/" className="flex items-center gap-2 group">
                                    <div className="h-9 w-9 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:rotate-12 transition-all">
                                        <ApplicationLogo className="h-6 w-auto fill-current text-indigo-500" />
                                    </div>
                                    <span className="text-xl font-black text-white tracking-tighter uppercase italic">Eventify</span>
                                </Link>
                            </div>

                            <div className="hidden space-x-8 sm:-my-px sm:ms-10 sm:flex">
                                <NavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                    className="text-slate-400 hover:text-white uppercase text-[10px] font-black tracking-widest"
                                >
                                    Nexus
                                </NavLink>
                                <NavLink
                                    href={route('messages.index')}
                                    active={route().current('messages.index')}
                                    className="text-slate-400 hover:text-white uppercase text-[10px] font-black tracking-widest flex items-center gap-2"
                                >
                                    Signals
                                    {usePage().props.auth.unread_messages_count > 0 && (
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                                        </span>
                                    )}
                                </NavLink>
                                <NavLink
                                    href={route('home')}
                                    active={route().current('home')}
                                    className="text-slate-400 hover:text-white uppercase text-[10px] font-black tracking-widest"
                                >
                                    Explore
                                </NavLink>
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center">
                            <div className="relative ms-3">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center gap-3 rounded-xl bg-white/5 px-4 py-2 text-[10px] font-black uppercase tracking-widest leading-4 text-slate-300 transition duration-150 ease-in-out hover:text-white hover:bg-white/10 focus:outline-none border border-white/5"
                                            >
                                                <div className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.5)] ${user.role === 'admin' ? 'bg-red-500 shadow-red-500/50' :
                                                    user.role === 'organizer' ? 'bg-indigo-500 shadow-indigo-500/50' :
                                                        'bg-emerald-500 shadow-emerald-500/50'
                                                    }`} />
                                                {user.name}

                                                <svg
                                                    className="-me-0.5 ms-2 h-3 w-3 opacity-50"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content contentClasses="py-1 bg-slate-800 border border-white/10 shadow-2xl">
                                        <Dropdown.Link
                                            href={route('profile.edit')}
                                            className="text-slate-300 hover:bg-white/5"
                                        >
                                            Profile
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            className="text-slate-300 hover:bg-white/5"
                                        >
                                            Log Out
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center sm:hidden">
                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="inline-flex items-center justify-center rounded-md p-2 text-slate-400 transition duration-150 ease-in-out hover:bg-white/5 hover:text-white focus:outline-none"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    className={
                        (showingNavigationDropdown ? 'block' : 'hidden') +
                        ' sm:hidden border-t border-white/5 bg-slate-900/90'
                    }
                >
                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink
                            href={route('dashboard')}
                            active={route().current('dashboard')}
                            className="text-slate-300"
                        >
                            Dashboard
                        </ResponsiveNavLink>
                        <ResponsiveNavLink
                            href={route('messages.index')}
                            active={route().current('messages.index')}
                            className="text-slate-300 flex items-center justify-between"
                        >
                            Signals
                            {usePage().props.auth.unread_messages_count > 0 && (
                                <span className="bg-indigo-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black">
                                    {usePage().props.auth.unread_messages_count} NEW
                                </span>
                            )}
                        </ResponsiveNavLink>
                        <ResponsiveNavLink
                            href={route('events.index')}
                            active={route().current('events.index')}
                            className="text-slate-300"
                        >
                            Explore
                        </ResponsiveNavLink>
                    </div>

                    <div className="border-t border-white/5 pb-1 pt-4">
                        <div className="px-4">
                            <div className="text-base font-medium text-white">
                                {user.name}
                            </div>
                            <div className="text-sm font-medium text-slate-400">
                                {user.email}
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')} className="text-slate-300">
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                href={route('logout')}
                                as="button"
                                className="text-slate-300"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-transparent border-b border-white/5">
                    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {children}
            </main>
            <DevManipulationMenu />
        </div>
    );
}
