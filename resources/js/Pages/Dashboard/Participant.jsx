import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { Ticket, Calendar, QrCode, Heart, Sparkles, MapPin, Zap, MessageSquare } from 'lucide-react';

export default function Participant({ auth, myRegistrations, stats, suggestedEvents }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <h2 className="font-black text-2xl text-white leading-tight uppercase tracking-tighter">My Experience Node</h2>
                    <div className="flex gap-4">
                        <Link
                            href={route('messages.index')}
                            className="bg-white/5 p-3 rounded-2xl border border-white/5 text-slate-400 hover:text-white transition-all relative group"
                        >
                            <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            {usePage().props.auth.unread_messages_count > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500 text-[6px] text-white items-center justify-center font-black">
                                        {usePage().props.auth.unread_messages_count}
                                    </span>
                                </span>
                            )}
                        </Link>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
                            <Heart className="w-4 h-4 text-pink-500 fill-current" />
                            <span className="text-white font-bold">{stats.wishlist_count}</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                            <Zap className="w-4 h-4 text-indigo-400" />
                            <span className="text-indigo-400 font-bold">{stats.upcoming_count} Upcoming</span>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="My Tickets" />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Content: Tickets */}
                <div className="lg:col-span-3 space-y-8">
                    {myRegistrations.length > 0 ? (
                        <div className="grid grid-cols-1 gap-8">
                            {myRegistrations.map(reg => (
                                <TicketCard key={reg.id} registration={reg} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-24 glass-card border-dashed">
                            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                                <Ticket className="w-10 h-10 text-slate-700" />
                            </div>
                            <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Terminal Empty</h3>
                            <p className="text-slate-500 font-medium mb-8 max-w-sm mx-auto">Your experience node is currently offline. Acquire a pass to initialize the pulse.</p>
                            <Link href={route('events.index')} className="btn-premium px-10 py-4">
                                Discover Nexus
                            </Link>
                        </div>
                    )}
                </div>

                {/* Sidebar: Recommendations */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-5 h-5 text-indigo-400" />
                        <h3 className="text-sm font-black text-white uppercase tracking-widest">Recommended</h3>
                    </div>

                    {suggestedEvents.map(event => (
                        <Link
                            key={event.id}
                            href={route('events.show', event.slug)}
                            className="block group"
                        >
                            <GlassCard className="p-4 border-white/5 hover:border-indigo-500/30 transition-all duration-300">
                                <div className="h-32 rounded-xl overflow-hidden mb-4 relative">
                                    <img
                                        src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-[0.2em]">
                                        {event.category.name}
                                    </div>
                                </div>
                                <h4 className="text-white font-bold text-sm line-clamp-1 group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{event.title}</h4>
                                <div className="flex items-center gap-2 text-slate-500 text-[10px] mt-2 font-bold uppercase tracking-widest">
                                    <Calendar className="w-3 h-3 text-indigo-500" />
                                    {new Date(event.date).toLocaleDateString()}
                                </div>
                            </GlassCard>
                        </Link>
                    ))}

                    <GlassCard className="bg-gradient-to-br from-indigo-600/20 to-purple-700/20 border-indigo-500/30 p-6">
                        <h4 className="text-white font-black text-xs uppercase tracking-widest mb-2">Elite Status</h4>
                        <p className="text-slate-400 text-[10px] leading-relaxed font-medium">
                            Attend <span className="text-white">3 more</span> events to unlock the <span className="text-indigo-400 font-bold">VIP PROTOCOL</span> badge.
                        </p>
                    </GlassCard>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

const TicketCard = ({ registration }) => {
    const { event } = registration;
    const [showQR, setShowQR] = React.useState(false);

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${registration.qr_token}&bgcolor=0f172a&color=ffffff&margin=20`;

    return (
        <GlassCard className="flex flex-col md:flex-row p-0 overflow-hidden group relative">
            <div className="w-full md:w-1/3 h-48 md:h-auto overflow-hidden">
                <img
                    src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
            </div>

            <div className="flex-grow p-6 flex flex-col justify-between relative">
                {/* Visual Ticket Perforation Effect */}
                <div className="hidden md:block absolute left-0 top-0 bottom-0 w-px border-l-[3px] border-dashed border-slate-700/50" />

                <div>
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-white leading-tight">{event.title}</h3>
                        <div className="flex flex-col items-end gap-1">
                            <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase rounded border border-indigo-500/20">
                                {event.category.name}
                            </span>
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase rounded border border-emerald-500/20">
                                {registration.ticket_type?.name}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2 mt-4">
                        <div className="flex items-center text-slate-400 text-sm">
                            <Calendar className="w-4 h-4 mr-2" />
                            {new Date(event.date).toLocaleDateString()} at {event.start_time}
                        </div>
                        <div className="flex items-center text-slate-400 text-sm">
                            <QrCode className="w-4 h-4 mr-2" />
                            Status: <span className={`ml-1 font-bold ${registration.attended_at ? 'text-emerald-400' : 'text-indigo-400'}`}>
                                {registration.attended_at ? 'Attended' : 'Ready to use'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex gap-4">
                    <button
                        onClick={() => setShowQR(!showQR)}
                        className="btn-premium flex-grow text-sm py-2"
                    >
                        {showQR ? 'Hide QR' : 'Show Ticket QR'}
                    </button>
                    <Link href={route('events.show', event.slug)} className="btn-glass flex-grow text-center text-sm py-2">
                        Event Details
                    </Link>
                </div>
            </div>

            {/* Expansive QR Overlay */}
            {showQR && (
                <div className="   inset-0 bg-slate-950/95 backdrop-blur-xl z-20 flex flex-col items-center justify-center p-6 animate-in zoom-in duration-300">
                    <div className="bg-white p-4 rounded-3xl shadow-[0_0_50px_rgba(79,70,229,0.3)]">
                        <img src={qrUrl} alt="Ticket QR Code" className="w-40 h-40 " />
                    </div>
                    <p className="text-white font-bold mt-6 text-lg">Scan at Admission</p>
                    <p className="text-slate-500 text-xs mt-2 font-mono">ID: {registration.qr_token}</p>
                    <button
                        onClick={() => setShowQR(false)}
                        className="mt-8 text-slate-400 hover:text-white transition-colors"
                    >
                        Close
                    </button>
                </div>
            )}
        </GlassCard>
    );
};
