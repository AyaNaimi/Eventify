import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { Users, Calendar, CheckCircle, Clock, Database, Trash2, Shield, Zap, DollarSign, Activity } from 'lucide-react';
import { Link, router } from '@inertiajs/react';

export default function Admin({ auth, stats, pendingEvents, allEvents }) {
    const handleReset = () => {
        if (confirm('Developer Authority Required: This will wipe ALL current data and re-seed the default ones. Continue?')) {
            router.post(route('admin.reset-db'));
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                            <Shield className="w-5 h-5 text-primary" />
                        </div>
                        <h2 className="font-black text-2xl text-foreground leading-tight uppercase tracking-tighter">Central Command</h2>
                    </div>
                    <div className="flex gap-4">
                        <Link
                            href={route('organizer.staff.index')}
                            className="btn-glass flex items-center gap-2"
                        >
                            <Users className="w-4 h-4" /> Personnel
                        </Link>
                        <button
                            onClick={handleReset}
                            className="btn-glass border-cyan-400/30 text-cyan-200 hover:bg-cyan-500/15 flex items-center gap-2 px-6"
                        >
                            <Database className="w-3.5 h-3.5" /> Re-Initialize Database
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Admin Dashboard" />

            <div className="space-y-8">
                {/* System Stability Monitor - Innovation */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <GlassCard className="lg:col-span-2 p-8 flex flex-col justify-between">
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-emerald-400" />
                                <h3 className="text-sm font-black text-foreground uppercase tracking-widest">System Stability</h3>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400 animate-pulse">TERMINAL ONLINE</span>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Load Pulse</span>
                                <span className="text-foreground font-mono text-sm">{stats.system_load}%</span>
                            </div>
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all duration-1000" style={{ width: `${stats.system_load * 100}%` }} />
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-8 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
                        <div className="flex items-center gap-2 mb-4">
                            <DollarSign className="w-5 h-5 text-primary" />
                            <h3 className="text-sm font-black text-foreground uppercase tracking-widest">Global Vault</h3>
                        </div>
                        <h4 className="text-4xl font-black text-foreground tracking-tighter">${stats.revenue_global}</h4>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-2">+12.4% vs last period</p>
                    </GlassCard>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Identity Count" value={stats.total_users} icon={<Users className="text-primary" />} />
                    <StatCard title="Active Nexus" value={stats.total_events} icon={<Calendar className="text-primary" />} />
                    <StatCard title="Pending Sync" value={stats.pending_events} icon={<Clock className="text-yellow-400" />} />
                    <StatCard title="Access Logs" value={stats.total_registrations} icon={<CheckCircle className="text-green-400" />} />
                </div>

                {/* Pending Approvals */}
                <div className="dashboard-panel overflow-hidden">
                    <div className="p-6 border-b border-white/5">
                        <h3 className="text-lg font-bold text-foreground">Pending Event Approvals</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-slate-400 text-xs uppercase">
                                <tr>
                                    <th className="px-6 py-4">Event</th>
                                    <th className="px-6 py-4">Organizer</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {pendingEvents.length > 0 ? pendingEvents.map(event => (
                                    <tr key={event.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-foreground">{event.title}</div>
                                            <div className="text-xs text-slate-500">{event.category?.name}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-300">{event.organizer.name}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={route('events.approve', event.slug)} method="post" as="button" className="px-3 py-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg text-xs font-medium">
                                                    Approve
                                                </Link>
                                                <Link href={route('events.reject', event.slug)} method="post" as="button" className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-medium">
                                                    Reject
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="3" className="px-6 py-10 text-center text-slate-500">No pending approvals</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Global Moderation */}
                <div className="dashboard-panel overflow-hidden">
                    <div className="p-6 border-b border-white/5">
                        <h3 className="text-lg font-bold text-foreground">Global Moderation (All Events)</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 text-slate-400 text-xs uppercase">
                                <tr>
                                    <th className="px-6 py-4">Event</th>
                                    <th className="px-6 py-4">Organizer</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {allEvents?.map(event => (
                                    <tr key={event.id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 text-sm text-foreground font-medium">{event.title}</td>
                                        <td className="px-6 py-4 text-sm text-slate-300">{event.organizer.name}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${event.status === 'approved' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                                                }`}>
                                                {event.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link
                                                href={route('admin.events.destroy', event.slug)}
                                                method="delete"
                                                as="button"
                                                onBefore={() => confirm('Admin: Permanently delete this event?')}
                                                className="text-red-400 hover:text-red-300 text-xs font-bold"
                                            >
                                                Delete
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

const StatCard = ({ title, value, icon }) => (
    <GlassCard className="flex items-center gap-4">
        <div className="p-3 bg-white/5 rounded-xl">
            {icon}
        </div>
        <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
            <h4 className="text-2xl font-bold text-foreground mt-1">{value}</h4>
        </div>
    </GlassCard>
);

