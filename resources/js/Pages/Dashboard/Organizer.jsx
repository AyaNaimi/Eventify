import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { Plus, Users, Calendar, DollarSign, Activity, Search, QrCode, CheckCircle, XCircle, ArrowRight, Zap, MessageSquare } from 'lucide-react';
import SalesHeatmap from '@/Components/SalesHeatmap';

export default function Organizer({ auth, myEvents, stats, recentCheckIns, chartData }) {
    // ... existings vars
    const [checkInToken, setCheckInToken] = React.useState('');
    const [verifying, setVerifying] = React.useState(false);
    const [scanResult, setScanResult] = React.useState(null);
    const [showVerifyModal, setShowVerifyModal] = React.useState(false);

    // ... existing handlers

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <h2 className="font-semibold text-xl text-white leading-tight">Organizer Dashboard</h2>
                    <div className="flex gap-4">
                        <Link
                            href={route('messages.index')}
                            className="btn-glass flex items-center gap-2 text-sm border-white/10 text-slate-400 hover:text-white relative"
                        >
                            <MessageSquare className="w-4 h-4" /> Signals
                            {usePage().props.auth.unread_messages_count > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500 text-[6px] text-white items-center justify-center font-black">
                                        {usePage().props.auth.unread_messages_count}
                                    </span>
                                </span>
                            )}
                        </Link>
                        <button
                            onClick={() => setShowVerifyModal(true)}
                            className="btn-glass flex items-center gap-2 text-sm border-indigo-500/30 text-indigo-400"
                        >
                            <QrCode className="w-4 h-4" /> Verify Ticket
                        </button>
                        <Link href={route('events.create')} className="btn-premium flex items-center gap-2 text-sm">
                            <Plus className="w-4 h-4" /> Create Event
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Organizer Dashboard" />

            {/* Check-in Modal Overlay */}
            {showVerifyModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <GlassCard className="max-w-md w-full p-8 relative">
                        <button onClick={() => { setShowVerifyModal(false); setScanResult(null); }} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                            <XCircle className="w-6 h-6" />
                        </button>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <QrCode className="w-8 h-8 text-indigo-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white">Ticket Verification</h3>
                            <p className="text-slate-400 text-sm mt-1">Scan or enter the ticket token manually</p>
                        </div>

                        {!scanResult ? (
                            <form onSubmit={handleCheckIn} className="space-y-4">
                                <input
                                    type="text"
                                    className="glass-input w-full text-center py-4 text-lg font-mono tracking-widest"
                                    placeholder="PASTE-UUID-HERE"
                                    value={checkInToken}
                                    onChange={e => setCheckInToken(e.target.value)}
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    disabled={verifying || !checkInToken}
                                    className="w-full btn-premium py-4 flex items-center justify-center gap-3 text-lg"
                                >
                                    {verifying ? 'Verifying...' : 'Validate Entry'} <ArrowRight className="w-5 h-5" />
                                </button>
                            </form>
                        ) : (
                            <div className={`p-6 rounded-2xl text-center space-y-4 animate-in zoom-in duration-300 ${scanResult.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                                {scanResult.type === 'success' ? (
                                    <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                                ) : (
                                    <XCircle className="w-12 h-12 text-red-400 mx-auto" />
                                )}
                                <div>
                                    <h4 className={`text-xl font-bold ${scanResult.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>{scanResult.message}</h4>
                                    {scanResult.detail && <p className="text-slate-300 mt-1">{scanResult.detail}</p>}
                                </div>
                                <button
                                    onClick={() => setScanResult(null)}
                                    className="btn-glass w-full mt-4"
                                >
                                    Verify Another Ticket
                                </button>
                            </div>
                        )}
                    </GlassCard>
                </div>
            )}

            <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <StatCard title="Total Events" value={stats.total_events} icon={<Calendar className="text-blue-400" />} />
                    <StatCard title="Total Attendees" value={stats.total_participants} icon={<Users className="text-purple-400" />} />
                    <StatCard title="Total Revenue" value={`$${stats.total_revenue}`} icon={<DollarSign className="text-emerald-400" />} />
                    <StatCard title="Attendance" value={`${stats.attendance_rate}%`} icon={<Activity className="text-amber-400" />} />
                </div>

                {/* Sales Heatmap Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-3 glass-card p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <Activity className="w-5 h-5 text-indigo-400" />
                            <h3 className="text-sm font-black text-white uppercase tracking-widest">Revenue Heatmap</h3>
                        </div>
                        <SalesHeatmap data={chartData} />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* ... */}
                    {/* Event Management - Main Column */}
                    <div className="lg:col-span-3 space-y-8">
                        <div className="glass-card">
                            <div className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                                <h3 className="text-lg font-bold text-white uppercase tracking-tighter">My Controlled Events</h3>
                                <div className="relative w-full md:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                                    <input type="text" placeholder="Search my events..." className="glass-input w-full pl-9 h-10 text-xs" />
                                </div>
                            </div>

                            {/* Desktop Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-white/5 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                                        <tr>
                                            <th className="px-6 py-4">Event Identity</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Admission</th>
                                            <th className="px-6 py-4 text-right">Control</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-sm">
                                        {myEvents.length > 0 ? myEvents.map(event => (
                                            <tr key={event.id} className="hover:bg-white/5 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="text-white font-bold">{event.title}</div>
                                                    <div className="text-[10px] text-slate-500 uppercase">{event.category.name}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${event.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                        event.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                                        }`}>
                                                        {event.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-grow w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-indigo-500"
                                                                style={{ width: `${(event.current_participants / event.max_participants) * 100}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-[10px] text-slate-400 font-mono">
                                                            {event.current_participants}/{event.max_participants}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link
                                                            href={route('events.edit', event.slug)}
                                                            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all"
                                                        >
                                                            Edit
                                                        </Link>
                                                        <button
                                                            onClick={() => {
                                                                if (confirm('Irreversible Action: Delete this event?')) {
                                                                    router.post(route('events.destroy', event.slug), {
                                                                        _method: 'DELETE',
                                                                        preserveScroll: true
                                                                    });
                                                                }
                                                            }}
                                                            className="p-2 hover:bg-red-500/10 rounded-lg text-red-400/70 hover:text-red-400 transition-all"
                                                        >
                                                            Drop
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-20 text-center text-slate-500">
                                                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-10" />
                                                    <p className="uppercase tracking-widest font-bold text-xs">No active events in your terminal</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards (Visible only on small screens) */}
                            <div className="md:hidden space-y-4 p-4">
                                {myEvents.length > 0 ? myEvents.map(event => (
                                    <div key={event.id} className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="text-white font-bold">{event.title}</h4>
                                                <p className="text-[10px] text-slate-500 uppercase">{event.category.name}</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${event.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                                {event.status}
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between text-[10px] text-slate-400 uppercase font-black">
                                                <span>Capacity</span>
                                                <span>{event.current_participants} / {event.max_participants}</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-indigo-500" style={{ width: `${(event.current_participants / event.max_participants) * 100}%` }} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 pt-2">
                                            <Link href={route('events.edit', event.slug)} className="btn-glass text-center py-2 text-xs">Edit</Link>
                                            <button
                                                onClick={() => {
                                                    if (confirm('Irreversible Action: Delete this event?')) {
                                                        router.post(route('events.destroy', event.slug), {
                                                            _method: 'DELETE',
                                                            preserveScroll: true
                                                        });
                                                    }
                                                }}
                                                className="bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl py-2 text-xs font-bold transition-colors"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center text-slate-500 py-10">No events found.</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Live Pulse - Sidebar Column */}
                    <div className="space-y-6">
                        <div className="glass-card p-6">
                            <div className="flex items-center gap-2 mb-6">
                                <div className="relative">
                                    <Zap className="w-5 h-5 text-indigo-400" />
                                    <div className="absolute inset-0 text-indigo-400 animate-ping opacity-50"><Zap className="w-5 h-5" /></div>
                                </div>
                                <h3 className="text-sm font-black text-white uppercase tracking-widest">Live Activity</h3>
                            </div>

                            <div className="space-y-6">
                                {recentCheckIns.length > 0 ? recentCheckIns.map(reg => (
                                    <div key={reg.id} className="flex gap-4 items-start animate-in slide-in-from-right duration-500">
                                        <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,1)]" />
                                        <div>
                                            <p className="text-xs text-white font-bold">{reg.user.name}</p>
                                            <p className="text-[10px] text-slate-500 uppercase mt-0.5">{reg.event.title}</p>
                                            <p className="text-[9px] text-indigo-400 mt-1 font-mono">{new Date(reg.attended_at).toLocaleTimeString()}</p>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="py-10 text-center border border-dashed border-white/5 rounded-2xl">
                                        <p className="text-[10px] text-slate-600 uppercase font-black">Waiting for pulse...</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <GlassCard className="bg-indigo-600/10 border-indigo-500/20">
                            <h4 className="text-white font-black text-xs uppercase tracking-widest mb-2">Pro Tip</h4>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                                Events with clear descriptions and high-quality images have <span className="text-white">40% higher</span> conversion rates. Try our <span className="text-indigo-400">AI Assist</span> during creation!
                            </p>
                        </GlassCard>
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
            <h4 className="text-2xl font-bold text-white mt-1">{value}</h4>
        </div>
    </GlassCard>
);
