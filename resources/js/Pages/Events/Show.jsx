import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import GuestLayout from '@/Layouts/GuestLayout';
import GlassCard from '@/Components/GlassCard';
import { Calendar, MapPin, Users, Clock, ArrowLeft, ShieldCheck, Ticket, Eye, Heart, Sparkles, Zap, MessageSquare, Send, X } from 'lucide-react';

export default function Show({ auth, event, isRegistered, isWishlisted }) {
    const Layout = auth.user ? AuthenticatedLayout : GuestLayout;
    const [selectedTicket, setSelectedTicket] = useState(event.ticket_types[0]?.id || null);
    const [viewers, setViewers] = useState(Math.floor(Math.random() * 15) + 3);
    const [showContactModal, setShowContactModal] = useState(false);

    const { post, processing } = useForm({
        ticket_type_id: selectedTicket
    });

    const contactForm = useForm({
        receiver_id: event.organizer_id,
        event_id: event.id,
        content: ''
    });

    const handleContact = (e) => {
        e.preventDefault();
        contactForm.post(route('messages.store'), {
            onSuccess: () => {
                setShowContactModal(false);
                contactForm.reset();
            },
            preserveScroll: true
        });
    };

    const { data: reviewData, setData: setReviewData, post: postReview, processing: reviewProcessing, reset: resetReview } = useForm({
        rating: 5,
        comment: ''
    });

    const submitReview = (e) => {
        e.preventDefault();
        postReview(route('events.reviews.store', event.slug), {
            onSuccess: () => resetReview(),
            preserveScroll: true
        });
    };

    useEffect(() => {
        const interval = setInterval(() => {
            setViewers(prev => Math.max(1, prev + (Math.random() > 0.5 ? 1 : -1)));
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    const handleRegister = () => {
        post(route('events.register', event.slug), {
            data: { ticket_type_id: selectedTicket }
        });
    };

    const currentTicket = event.ticket_types.find(t => t.id === selectedTicket);

    return (
        <Layout
            user={auth.user}
            header={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                        <Link href={route('home')} className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-slate-400 transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h2 className="font-semibold text-xl text-white leading-tight uppercase tracking-tighter">Event Nexus</h2>
                    </div>
                </div>
            }
        >
            <Head title={event.title} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 pb-20">
                {/* Left Column: Image and Description */}
                <div className="lg:col-span-2 space-y-6 lg:space-y-8">
                    <div className="relative h-[20rem] md:h-[30rem] w-full rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl border border-white/10 group">
                        <img
                            src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                            alt={event.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/20 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10 md:right-10 flex flex-col md:flex-row justify-between items-end gap-4">
                            <div className="max-w-xl w-full">
                                <span className="px-4 py-1.5 md:px-5 md:py-2 bg-indigo-600/90 backdrop-blur-xl text-white text-[9px] md:text-[10px] font-black rounded-full mb-4 md:mb-6 inline-block uppercase tracking-[0.2em] shadow-2xl border border-white/10">
                                    {event.category.name}
                                </span>
                                <h1 className="text-3xl sm:text-4xl md:text-7xl font-black text-white tracking-tighter leading-[0.9] drop-shadow-2xl mb-2">
                                    {event.title}
                                </h1>
                                {/* Debugging Status Badge */}
                                <div className="mt-2 md:mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/10 backdrop-blur-md">
                                    <div className={`w-2 h-2 rounded-full ${event.status === 'approved' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                                    <span className="text-[9px] md:text-[10px] font-mono text-white/70 uppercase tracking-widest">
                                        System Status: {event.status}
                                    </span>
                                </div>
                            </div>
                            <div className="hidden md:flex items-center gap-3 bg-white/5 backdrop-blur-2xl px-5 py-3 rounded-[2rem] border border-white/10 text-white text-[10px] font-black uppercase tracking-widest shadow-2xl">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                {viewers} SYNCED USERS
                            </div>
                        </div>
                    </div>

                    <div className="glass-card bg-white/5 p-12 space-y-12">
                        <div>
                            <h3 className="text-3xl font-black text-white mb-8 tracking-tighter uppercase">Conceptual Brief</h3>
                            <div className="prose prose-invert max-w-none text-slate-400 leading-relaxed text-lg font-medium">
                                {event.description.split('\n').map((para, i) => (
                                    <p key={i} className="mb-6">{para}</p>
                                ))}
                            </div>
                        </div>

                        {/* Ticket Types Selection */}
                        <div className="pt-12 border-t border-white/5">
                            <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-4 tracking-tighter uppercase">
                                <Ticket className="w-8 h-8 text-indigo-400" />
                                Access Protocols
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {event.ticket_types.map(ticket => (
                                    <button
                                        key={ticket.id}
                                        onClick={() => setSelectedTicket(ticket.id)}
                                        className={`p-8 rounded-[2rem] border-2 text-left transition-all duration-300 relative overflow-hidden group/btn ${selectedTicket === ticket.id
                                            ? 'bg-indigo-600/10 border-indigo-500 shadow-[0_0_30px_rgba(79,70,229,0.1)]'
                                            : 'bg-white/5 border-white/5 hover:bg-white/10'
                                            }`}
                                    >
                                        <div className="relative z-10">
                                            <div className="flex justify-between items-start mb-3">
                                                <span className={`text-lg font-black uppercase tracking-tight ${selectedTicket === ticket.id ? 'text-white' : 'text-slate-400'}`}>
                                                    {ticket.name}
                                                </span>
                                                <span className="text-2xl font-black text-indigo-400">${ticket.price}</span>
                                            </div>
                                            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">
                                                {ticket.capacity - ticket.sold} Slots Available
                                            </div>
                                        </div>
                                        {selectedTicket === ticket.id && (
                                            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500 rotate-45 translate-x-10 -translate-y-10" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Community Buzz Section - Innovation */}
                        <div className="pt-12 border-t border-white/5">
                            <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3 tracking-tighter uppercase">
                                <Sparkles className="w-7 h-7 text-indigo-400" />
                                Community Buzz
                            </h3>

                            <div className="space-y-6">
                                {isRegistered && (
                                    <div className="p-8 rounded-[2.5rem] bg-indigo-500/5 border border-indigo-500/10 mb-10 overflow-hidden relative">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[40px] rounded-full" />
                                        <h4 className="text-white font-black text-xs uppercase tracking-widest mb-6 flex items-center gap-2">
                                            <Zap className="w-4 h-4 text-indigo-400" /> Direct Transmission
                                        </h4>
                                        <form onSubmit={submitReview} className="space-y-4 relative z-10">
                                            <div className="flex gap-2 mb-4">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setReviewData('rating', star)}
                                                        className={`w-8 h-8 rounded-full border transition-all flex items-center justify-center ${reviewData.rating >= star ? 'bg-indigo-500 border-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.4)]' : 'bg-white/5 border-white/10 text-slate-500'}`}
                                                    >
                                                        <span className={`text-[10px] font-black ${reviewData.rating >= star ? 'text-white' : ''}`}>{star}</span>
                                                    </button>
                                                ))}
                                            </div>
                                            <textarea
                                                value={reviewData.comment}
                                                onChange={e => setReviewData('comment', e.target.value)}
                                                className="glass-input w-full min-h-[100px] text-xs py-4 placeholder-slate-600 focus:ring-1 focus:ring-indigo-500/50"
                                                placeholder="Initialize community log... What was the experience like?"
                                            />
                                            <div className="flex justify-end">
                                                <button
                                                    disabled={reviewProcessing}
                                                    className="btn-premium py-3 px-8 text-[10px] uppercase font-black tracking-widest"
                                                >
                                                    {reviewProcessing ? 'Transmitting...' : 'Upload Review'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                )}

                                {event.reviews?.length > 0 ? event.reviews.map(review => (
                                    <div key={review.id} className="p-8 rounded-[2.5rem] bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all group">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center text-sm font-black text-slate-300 shadow-inner">
                                                    {review.user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-white uppercase tracking-tight">{review.user.name}</p>
                                                    <div className="flex gap-1.5 mt-1">
                                                        {[...Array(5)].map((_, i) => (
                                                            <div key={i} className={`w-2 h-2 rounded-full ${i < review.rating ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]' : 'bg-white/10'}`} />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-[10px] text-slate-500 font-mono uppercase font-bold tracking-widest bg-white/5 px-3 py-1 rounded-full">
                                                {new Date(review.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="text-slate-400 text-sm leading-relaxed font-medium">"{review.comment}"</p>
                                    </div>
                                )) : (
                                    <div className="py-16 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                                        <Users className="w-16 h-16 text-slate-700 mx-auto mb-6 opacity-20" />
                                        <p className="text-slate-500 font-black text-xs uppercase tracking-[0.3em]">Quiet Pulse. No community logs yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Info Card and Action */}
                <div className=" space-y-8">
                    <GlassCard className=" p-10 space-y-10 sticky top-24 overflow-hidden group rounded-[3rem] bg-white/5">
                        <div className="absolute -top-20 -right-20 w-48 h-48 bg-indigo-600/20 blur-[80px] rounded-full group-hover:bg-indigo-600/40 transition-all duration-1000" />

                        <div className="space-y-8 relative z-10">
                            <InfoItem
                                icon={<Calendar className="w-5 h-5 text-indigo-400" />}
                                label="Pulse Date"
                                value={new Date(event.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            />
                            <InfoItem
                                icon={<Clock className="w-5 h-5 text-indigo-400" />}
                                label="Temporal Slot"
                                value={`${event.start_time} - ${event.end_time}`}
                            />
                            <InfoItem
                                icon={<MapPin className="w-5 h-5 text-indigo-400" />}
                                label="Geo-location"
                                value={event.location}
                            />
                        </div>

                        <div className="pt-10 border-t border-white/5 space-y-8 relative z-10">
                            {!isRegistered && (
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest block mb-3">Access Token / Voucher</label>
                                    <div className="relative group">
                                        <input
                                            type="text"
                                            placeholder="EVENTIFY-X2026"
                                            className="glass-input w-full h-14 text-xs font-mono uppercase border-white/10 group-focus-within:border-indigo-500/50 transition-all rounded-2xl"
                                        />
                                        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 text-[10px] font-black uppercase hover:text-white transition-colors">Apply</button>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between items-end mb-4">
                                <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] pb-1">Admission</span>
                                <span className="text-5xl font-black text-white tracking-tighter">${currentTicket?.price || 0}</span>
                            </div>

                            {isRegistered ? (
                                <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-[2.5rem] flex items-center gap-5 text-emerald-400">
                                    <ShieldCheck className="w-10 h-10" />
                                    <div>
                                        <p className="font-black text-sm uppercase tracking-tight">Verified Admission</p>
                                        <p className="text-[10px] text-emerald-500/60 uppercase font-bold tracking-widest">Pass stored in secure node.</p>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={handleRegister}
                                    disabled={processing || (currentTicket && parseInt(currentTicket.sold) >= parseInt(currentTicket.capacity))}
                                    className={`w-full py-6 rounded-[2.5rem] font-black text-sm uppercase tracking-[0.2em] transition-all shadow-[0_25px_50px_rgba(79,70,229,0.3)] ${(currentTicket && parseInt(currentTicket.sold) >= parseInt(currentTicket.capacity)) || processing
                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5 shadow-none'
                                        : 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white hover:scale-[1.03] hover:shadow-indigo-500/60 active:scale-95 border border-white/20'
                                        }`}
                                >
                                    {currentTicket && parseInt(currentTicket.sold) >= parseInt(currentTicket.capacity)
                                        ? 'Tier Sold Out'
                                        : (processing ? 'Processing...' : 'Initialize Pass')
                                    }
                                </button>
                            )}

                            <div className="flex items-center justify-center gap-3 text-slate-600 text-[10px] mt-4 font-black uppercase tracking-[0.3em]">
                                <ShieldCheck className="w-5 h-5 opacity-40" />
                                100% Encrypted Protocol
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard className=" p-10 rounded-[3rem] border-white/5 relative overflow-hidden group bg-white/5">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-[40px] rounded-full" />
                        <h4 className="font-black text-[10px] text-slate-600 uppercase tracking-[0.3em] mb-6">Authority Nexus</h4>
                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-5">
                                <div className="relative">
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center font-black text-indigo-400 text-2xl shadow-2xl">
                                        {event.organizer.name.charAt(0)}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-slate-950 flex items-center justify-center shadow-lg">
                                        <ShieldCheck className="w-3 h-3 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-white font-black uppercase tracking-tight text-lg">{event.organizer.name}</p>
                                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-0.5">Verified Nexus Host</p>
                                </div>
                            </div>
                            {auth.user && auth.user.id !== event.organizer_id && (
                                <button
                                    onClick={() => setShowContactModal(true)}
                                    className="p-4 bg-white/5 rounded-2xl hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 transition-all border border-white/10"
                                >
                                    <MessageSquare className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </GlassCard>
                </div>
            </div>

            {/* Nexus Uplink Modal */}
            {showContactModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <GlassCard className="max-w-lg w-full p-10 relative overflow-hidden bg-white/5">
                        <div className="absolute -top-20 -right-20 w-48 h-48 bg-indigo-500/10 blur-[80px] rounded-full" />

                        <button
                            onClick={() => { setShowContactModal(false); contactForm.reset(); }}
                            className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="mb-10 text-center">
                            <div className="w-16 h-16 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Zap className="w-8 h-8 text-indigo-400" />
                            </div>
                            <h3 className="text-3xl font-black text-white uppercase tracking-tighter">Nexus Uplink</h3>
                            <p className="text-slate-500 text-xs font-black uppercase tracking-widest mt-2 px-10">Initializing direct transmission to {event.organizer.name}</p>
                        </div>

                        <form onSubmit={handleContact} className="space-y-6 relative z-10">
                            <div>
                                <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest block mb-3">Transmission Payload</label>
                                <textarea
                                    value={contactForm.data.content}
                                    onChange={e => contactForm.setData('content', e.target.value)}
                                    className="glass-input w-full min-h-[150px] text-sm py-4 placeholder-slate-700 resize-none"
                                    placeholder="Enter your message to the host..."
                                    required
                                />
                                {contactForm.errors.content && (
                                    <p className="text-red-500 text-[10px] font-black uppercase mt-2 tracking-widest">{contactForm.errors.content}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={contactForm.processing}
                                className="w-full btn-premium py-5 flex items-center justify-center gap-4 text-xs font-black uppercase tracking-[0.2em]"
                            >
                                {contactForm.processing ? 'Transmitting...' : (
                                    <>
                                        Blast Signal <Send className="w-4 h-4" />
                                    </>
                                )}
                            </button>

                            <p className="text-[9px] text-slate-600 text-center uppercase font-black tracking-[0.3em]">
                                Secure Channel Verified: {auth.user.name.toUpperCase()} ↔ {event.organizer.name.toUpperCase()}
                            </p>
                        </form>
                    </GlassCard>
                </div>
            )}
        </Layout>
    );
}

const InfoItem = ({ icon, label, value }) => (
    <div className="flex gap-5">
        <div className="p-3 bg-white/5 rounded-2xl h-12 w-12 flex items-center justify-center border border-white/10 shadow-inner">
            {icon}
        </div>
        <div>
            <p className="text-slate-500 text-[10px] uppercase tracking-[0.2em] font-black pb-1">{label}</p>
            <p className="text-white font-bold text-sm tracking-tight">{value}</p>
        </div>
    </div>
);
