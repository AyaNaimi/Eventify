import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { 
    Calendar, MapPin, Clock, Users, Ticket, 
    Share2, Heart, MessageSquare, Star, ArrowRight,
    Zap, ShieldCheck, Globe, Info, Download, 
    ChevronRight, Check, X, CreditCard, Music, Flag
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import Navbar from '@/Components/Navbar';
import CustomCursor from '@/Components/CustomCursor';
import MagneticButton from '@/Components/MagneticButton';
import EventMap from '@/Components/EventMap';
import ReviewSection from '@/Components/Events/ReviewSection';
import Modal from '@/Components/Modal';

export default function Show({ auth, event, organizer, isRegistered, isFollowing }) {
    const [selectedTicket, setSelectedTicket] = useState(event.ticket_types[0]?.id || null);
    const [showContactModal, setShowContactModal] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    
    // Use the correct field for the image based on existing code
    const eventImage = event.image_path || event.image;

    const { post, processing, data, setData } = useForm({
        ticket_type_id: selectedTicket,
        message: '',
    });

    useEffect(() => {
        setData('ticket_type_id', selectedTicket);
    }, [selectedTicket]);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 100);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const containerRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 1.1]);
    const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

    const handleRegister = () => {
        if (!auth.user) {
            window.location.href = route('login');
            return;
        }
        post(route('events.register', event.slug || event.id));
    };

    const handleContact = (e) => {
        e.preventDefault();
        post(route('messages.store'), {
            onSuccess: () => {
                setShowContactModal(false);
                setData('message', '');
            },
        });
    };

    const currentTicket = event.ticket_types.find(t => t.id === selectedTicket);

    return (
        <div className="min-h-screen bg-[#02040a] text-white selection:bg-violet-500/30 font-sans" ref={containerRef}>
            <Head title={event.title} />
            <CustomCursor />
            <Navbar auth={auth} isPublic={true} />

            {/* --- HERO SECTION --- */}
            <section className="relative h-[70vh] w-full flex items-center justify-center overflow-hidden">
                <motion.div 
                    style={{ scale: heroScale }}
                    className="absolute inset-0 z-0"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#02040a] via-[#02040a]/40 to-transparent z-10" />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#02040a]/60 via-transparent to-transparent z-10" />
                    <img 
                        src={eventImage ? `/storage/${eventImage}` : 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2070'} 
                        className="w-full h-full object-cover grayscale brightness-75 contrast-[1.1]"
                        alt={event.title}
                    />
                </motion.div>

                <div className="relative z-20 max-w-7xl mx-auto px-6 w-full flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-8"
                    >
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <span className="px-5 py-2 rounded-xl bg-violet-600/10 border border-violet-600/20 text-violet-400 text-[10px] font-bold uppercase tracking-widest backdrop-blur-xl">
                                {event.category?.name}
                            </span>
                            <span className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-400 text-[10px] font-bold uppercase tracking-widest backdrop-blur-xl">
                                {new Date(event.date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </span>
                        </div>

                        <h1 className="text-5xl md:text-8xl font-extrabold text-white leading-tight tracking-tight max-w-4xl">
                            {event.title}
                        </h1>

                        <div className="flex items-center justify-center gap-12 mt-12">
                            <div className="flex flex-col items-center">
                                <span className="text-slate-500 text-[10px] uppercase tracking-widest font-bold mb-2">Horaires</span>
                                <span className="text-2xl font-bold tracking-tight text-white">{event.start_time} - {event.end_time}</span>
                            </div>
                            <div className="w-px h-14 bg-white/10" />
                            <div className="flex flex-col items-center">
                                <span className="text-slate-500 text-[10px] uppercase tracking-widest font-bold mb-2">Lieu</span>
                                <span className="text-2xl font-bold tracking-tight flex items-center gap-3 text-white">
                                    <MapPin className="w-5 h-5 text-violet-500" />
                                    {event.location.split(',')[0]}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* --- CONTENT GRID --- */}
            <main className="relative z-30 max-w-7xl mx-auto px-6 py-32">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-7 space-y-24">
                        
                        {/* About Section */}
                        <section className="space-y-10">
                            <div className="flex items-center gap-4">
                                <div className="h-px w-10 bg-violet-600" />
                                <span className="text-violet-400 text-[10px] font-bold uppercase tracking-widest">Détails de l'événement</span>
                            </div>
                            <div className="text-slate-400 text-lg leading-relaxed font-medium">
                                {event.description.split('\n').filter(Boolean).map((para, i) => (
                                    <p key={i} className="mb-6">{para}</p>
                                ))}
                            </div>
                        </section>

                        {/* Gallery Mockup */}
                        <section className="grid grid-cols-2 gap-6 h-[500px]">
                            <motion.div 
                                whileHover={{ scale: 0.99 }}
                                className="rounded-[2.5rem] overflow-hidden bg-slate-900 border border-white/5"
                            >
                                <img src={eventImage ? `/storage/${eventImage}` : 'https://images.unsplash.com/photo-1540575861501-7ad058ea3223?q=80&w=2070'} className="w-full h-full object-cover grayscale brightness-50 hover:grayscale-0 transition-all duration-700" />
                            </motion.div>
                            <div className="flex flex-col gap-6">
                                <motion.div 
                                    whileHover={{ scale: 0.99 }}
                                    className="h-1/2 rounded-[2.5rem] overflow-hidden bg-slate-900 border border-white/5"
                                >
                                    <img src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070" className="w-full h-full object-cover grayscale brightness-50 hover:grayscale-0 transition-all duration-700" />
                                </motion.div>
                                <motion.div 
                                    className="h-1/2 rounded-[2.5rem] bg-violet-600 p-10 flex items-center justify-center text-center shadow-2xl shadow-violet-600/20"
                                >
                                    <div className="space-y-4">
                                        <Check className="w-10 h-10 text-white mx-auto" />
                                        <p className="text-2xl font-bold text-white tracking-tight leading-tight">Vivez une expérience inoubliable.</p>
                                    </div>
                                </motion.div>
                            </div>
                        </section>

                        {/* Map Section */}
                        <section className="space-y-10">
                            <div className="flex items-center gap-4">
                                <div className="h-px w-10 bg-emerald-500" />
                                <span className="text-emerald-400 text-[10px] font-bold uppercase tracking-widest">Localisation</span>
                            </div>
                            <div className="h-[450px] w-full rounded-[2.5rem] overflow-hidden border border-white/5 relative bg-slate-900 shadow-2xl">
                                {event.latitude && event.longitude ? (
                                    <EventMap
                                        latitude={Number(event.latitude)}
                                        longitude={Number(event.longitude)}
                                        popupContent={event.location}
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
                                        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 text-slate-500">
                                            <MapPin className="w-8 h-8" />
                                        </div>
                                        <span className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">Coordonnées indisponibles</span>
                                    </div>
                                )}
                                <div className="absolute bottom-6 left-6 p-8 rounded-2xl bg-slate-900/90 backdrop-blur-2xl border border-white/10 z-10 max-w-sm shadow-3xl">
                                    <h4 className="text-lg font-bold text-white mb-2">Lieu de rendez-vous</h4>
                                    <p className="text-slate-400 text-sm font-medium leading-relaxed">{event.location}</p>
                                </div>
                            </div>
                        </section>

                        {/* Organizer Profile */}
                        <section className="p-10 rounded-[2.5rem] bg-slate-900 border border-white/5 flex flex-col md:flex-row items-center gap-8 shadow-2xl">
                            <div className="w-24 h-24 rounded-2xl overflow-hidden border border-white/10 relative group-hover:rotate-1 shadow-2xl">
                                <img src={organizer.avatar ? `/storage/${organizer.avatar}` : `https://ui-avatars.com/api/?name=${organizer.name}`} className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 transition-all" />
                            </div>
                            <div className="flex-1 space-y-4 text-center md:text-left">
                                <div className="space-y-1">
                                    <span className="text-violet-400 text-[10px] font-bold uppercase tracking-widest">Organisateur</span>
                                    <h3 className="text-2xl font-bold text-white tracking-tight">{organizer.name}</h3>
                                </div>
                                <p className="text-slate-400 text-sm font-medium max-w-md line-clamp-2">
                                    {organizer.bio || "Passionné par la création d'événements mémorables et innovants pour la communauté."}
                                </p>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                    <Link 
                                        href={isFollowing ? '#' : route('organizers.follow', organizer.id)} 
                                        method={isFollowing ? 'get' : 'post'} 
                                        as="button" 
                                        preserveScroll
                                        className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                                            isFollowing 
                                            ? 'bg-slate-800 text-slate-400 border border-white/5' 
                                            : 'bg-violet-600 text-white hover:bg-violet-500 shadow-lg shadow-violet-600/20'
                                        }`}
                                    >
                                        {isFollowing ? 'Suivi' : 'Suivre'}
                                    </Link>
                                    <button 
                                        onClick={() => setShowContactModal(true)}
                                        className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all"
                                    >
                                        Contacter
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT COLUMN: BOOKING */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-40 space-y-6">
                            
                            <div className="rounded-[2.5rem] bg-slate-900 border border-white/5 p-10 space-y-8 shadow-3xl overflow-hidden relative group">
                                <div className="absolute -top-24 -right-24 w-64 h-64 bg-violet-600/10 blur-[100px] pointer-events-none group-hover:bg-violet-600/20 transition-all duration-700" />
                                
                                <div className="flex items-center justify-between relative z-10">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Billetterie</span>
                                    <Ticket className="w-5 h-5 text-violet-500" />
                                </div>

                                <div className="space-y-3 relative z-10">
                                    {event.ticket_types.map((ticket) => (
                                        <button
                                            key={ticket.id}
                                            onClick={() => setSelectedTicket(ticket.id)}
                                            className={`w-full p-6 rounded-2xl border transition-all duration-300 relative flex items-center justify-between group/tier ${
                                                selectedTicket === ticket.id 
                                                ? 'bg-white text-black border-white shadow-3xl' 
                                                : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
                                            }`}
                                        >
                                            <div className="text-left">
                                                <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${selectedTicket === ticket.id ? 'text-black/60' : 'text-violet-400'}`}>
                                                    {ticket.name}
                                                </p>
                                                <p className="text-2xl font-bold tracking-tight">{ticket.price}€</p>
                                            </div>
                                            <div className="text-right">
                                                {selectedTicket === ticket.id && (
                                                    <div className="bg-violet-600 text-white p-2 rounded-xl">
                                                        <Check className="w-4 h-4" />
                                                    </div>
                                                )}
                                                <p className={`text-[10px] font-bold uppercase tracking-widest mt-2 ${selectedTicket === ticket.id ? 'text-black/40' : 'text-slate-600'}`}>
                                                    {ticket.capacity - ticket.sold} restants
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                <div className="pt-6 space-y-4 relative z-10">
                                    <div className="flex items-center justify-between text-slate-500 px-2">
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Pass sélectionné</span>
                                        <span className="text-sm font-bold text-white">{currentTicket?.name}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-slate-500 px-2">
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Frais de service</span>
                                        <span className="text-sm font-bold text-white">0.00€</span>
                                    </div>
                                    <div className="h-px w-full bg-white/5" />
                                    <div className="flex items-center justify-between px-2 pt-2">
                                        <span className="text-xl font-bold text-white">Total</span>
                                        <span className="text-4xl font-bold text-violet-400 tracking-tighter">{currentTicket?.price}€</span>
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10 pt-4">
                                    {!isRegistered ? (
                                        <button 
                                            onClick={handleRegister}
                                            disabled={processing || (currentTicket && parseInt(currentTicket.sold) >= parseInt(currentTicket.capacity))}
                                            className="w-full py-6 bg-violet-600 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-violet-500 transition-all shadow-xl shadow-violet-600/30"
                                        >
                                            {processing ? 'Traitement...' : 'Réserver mon billet'}
                                        </button>
                                    ) : (
                                        <div className="w-full py-6 bg-emerald-600/10 border border-emerald-600/20 text-emerald-400 font-bold uppercase tracking-widest text-[10px] rounded-2xl flex items-center justify-center gap-3">
                                            <ShieldCheck className="w-5 h-5" />
                                            Inscription validée
                                        </div>
                                    )}
                                    <p className="text-[10px] text-center text-slate-600 uppercase font-bold tracking-widest px-8 leading-relaxed">
                                        La réservation est ferme et définitive. Paiement sécurisé par SSL.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- REVIEWS SECTION --- */}
                <section className="mt-40 border-t border-white/5 pt-24">
                    <div className="flex flex-col md:flex-row items-baseline justify-between gap-10 mb-20">
                        <div className="space-y-4">
                            <span className="text-violet-400 text-xs font-bold uppercase tracking-[0.4em]">Communauté</span>
                            <h2 className="text-4xl md:text-7xl font-bold tracking-tight leading-tight">Avis & <br /> <span className="text-slate-800">Expériences.</span></h2>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <p className="text-5xl font-bold tracking-tighter text-white">4.9</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600 mt-1">Note globale</p>
                            </div>
                            <div className="w-px h-16 bg-white/10" />
                            <div className="flex gap-1.5 py-2">
                                {[1,2,3,4,5].map(s => <Star key={s} className="w-5 h-5 fill-violet-500 text-violet-500" />)}
                            </div>
                        </div>
                    </div>
                    
                    <ReviewSection event={event} reviews={event.reviews} isRegistered={isRegistered} auth={auth} />
                </section>
            </main>

            {/* --- CONTACT MODAL --- */}
            <Modal show={showContactModal} onClose={() => setShowContactModal(false)}>
                <div className="p-10 bg-zinc-900 text-white rounded-[3rem] border border-white/10">
                    <div className="flex justify-between items-start mb-10">
                        <div className="space-y-1">
                            <h3 className="text-3xl font-serif italic">Message Organizer</h3>
                            <p className="text-white/40 text-xs uppercase tracking-widest font-black">Direct uplink to {organizer.name}</p>
                        </div>
                        <button onClick={() => setShowContactModal(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                    
                    <form onSubmit={handleContact} className="space-y-8">
                        <div className="space-y-4">
                            <label className="text-[10px] uppercase tracking-widest font-black text-violet-400 px-2">Your Proposition</label>
                            <textarea
                                className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-white text-lg placeholder:text-white/10 focus:border-violet-500 transition-colors min-h-[200px]"
                                placeholder="Inquire about VIP arrangements, accessibility, or collaborations..."
                                value={data.message}
                                onChange={e => setData('message', e.target.value)}
                            />
                        </div>
                        
                        <div className="flex gap-4">
                            <button className="flex-1 py-6 bg-white text-black font-black uppercase tracking-widest text-xs rounded-3xl shadow-2xl">
                                Dispatch Message
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* --- FOOTER EXPERIENCE --- */}
            <footer className="py-40 px-6 border-t border-white/5 mt-40">
                <div className="max-w-7xl mx-auto flex flex-col items-center text-center space-y-16">
                    <h2 className="text-4xl md:text-6xl font-serif italic tracking-tighter opacity-20">Don't just attend.<br/>Be part of the architecture.</h2>
                    <div className="flex items-center gap-12">
                        <span className="text-[10px] font-black uppercase tracking-[.5em] text-white/40">Eventify © 2026</span>
                        <div className="flex gap-8">
                            {['IG', 'TW', 'FB', 'LI'].map(social => (
                                <span key={social} className="text-xs font-black hover:text-violet-400 cursor-pointer transition-colors uppercase tracking-widest italic">{social}</span>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
