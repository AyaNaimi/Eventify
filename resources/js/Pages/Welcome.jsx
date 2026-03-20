import React, { useState, useEffect, useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight, Star, Calendar, MapPin, Users, ShieldCheck, Zap, Globe,
    Sparkles, Play, MoveRight, Ticket, Plus, Music, Mic, Palette, Briefcase,
    GraduationCap, CheckCircle2, ChevronRight, Quote, QrCode, CreditCard, BarChart3, Megaphone,
    Search, Bell, Menu, X, User, LogOut, LayoutGrid, Send, Settings
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import Navbar from '@/Components/Navbar';
import CustomCursor from '@/Components/CustomCursor';
import MagneticText from '@/Components/MagneticText';

const TypeCard = ({ icon: Icon, title, image, color }) => (
    <motion.div
        whileHover={{ scale: 1.01, y: -4 }}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="group relative h-[380px] sm:h-[420px] md:h-[450px] rounded-[2rem] overflow-hidden cursor-pointer shadow-2xl border border-white/5"
    >
        <img src={image} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={title} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        
        <div className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10 md:right-10">
            <div className={`w-10 h-10 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center mb-4 md:mb-6 border border-white/20 group-hover:bg-${color}-500/80 group-hover:border-${color}-400/50 transition-all duration-500`}>
                <Icon className="w-4 h-4 md:w-5 md:h-5 text-white transition-colors" />
            </div>
            <h4 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-2 uppercase italic">{title}</h4>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity duration-500">Découvrir les événements</p>
        </div>
    </motion.div>
);

const FeatureCard = ({ icon: Icon, title, desc, className }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className={`relative bg-slate-900/50 border border-white/5 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 backdrop-blur-sm group hover:bg-slate-900 hover:border-white/10 transition-all duration-300 overflow-hidden ${className}`}
    >
        <div className="relative z-10">
            <div className="w-12 h-12 md:w-14 md:h-14 bg-violet-600/10 rounded-2xl flex items-center justify-center mb-6 md:mb-8 border border-violet-600/20 group-hover:bg-violet-600 transition-all duration-300">
                <Icon className="w-5 h-5 md:w-6 md:h-6 text-violet-400 group-hover:text-white transition-colors" />
            </div>
            <h4 className="text-xl md:text-2xl font-bold mb-3 md:mb-4 text-white tracking-tight">{title}</h4>
            <p className="text-slate-500 text-xs md:text-sm leading-relaxed font-medium">{desc}</p>
        </div>
    </motion.div>
);

const Step = ({ number, title, desc, isLast }) => (
    <motion.div 
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative group pb-16"
    >
        {!isLast && (
            <div className="absolute left-6 top-12 bottom-0 w-[2px] bg-gradient-to-b from-violet-600/50 to-transparent hidden lg:block" />
        )}
        <div className="flex gap-8 items-start">
            <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-violet-400 font-bold text-lg group-hover:bg-violet-600 group-hover:text-white transition-all shadow-lg group-hover:shadow-violet-500/20">
                {number}
            </div>
            <div>
                <h4 className="text-2xl font-bold mb-3 text-white tracking-tight group-hover:text-violet-400 transition-colors uppercase italic">{title}</h4>
                <p className="text-slate-500 leading-relaxed text-sm font-medium pr-8">{desc}</p>
            </div>
        </div>
    </motion.div>
);

const MagneticButton = ({ children, className }) => {
    const ref = useRef(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, { damping: 20, stiffness: 300 });
    const springY = useSpring(y, { damping: 20, stiffness: 300 });

    const handleMouseMove = (e) => {
        const { clientX, clientY } = e;
        const { left, top, width, height } = ref.current.getBoundingClientRect();
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        x.set((clientX - centerX) * 0.2);
        y.set((clientY - centerY) * 0.2);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ x: springX, y: springY }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export default function Welcome({ auth, upcomingEvents, categories }) {
    const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
    const nextEventDate = upcomingEvents && upcomingEvents[0] ? new Date(upcomingEvents[0].date) : null;
    const { scrollYProgress } = useScroll();
    const yParallax = useTransform(scrollYProgress, [0, 1], [0, -300]);
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    useEffect(() => {
        if (!nextEventDate) return;

        const timer = setInterval(() => {
            const now = new Date();
            const difference = nextEventDate - now;

            if (difference > 0) {
                setTimeLeft({
                    d: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    h: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    m: Math.floor((difference / 1000 / 60) % 60),
                    s: Math.floor((difference / 1000) % 60),
                });
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [nextEventDate]);

    return (
        <div className="min-h-screen bg-[#02040a] text-white selection:bg-violet-500/30 selection:text-white overflow-x-hidden font-sans">
            <Head title="Eventify | La Plateforme Événementielle Intelligente" />
            
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-purple-500 z-[100] origin-left shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                style={{ scaleX }}
            />

            <CustomCursor />

            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/5 blur-[120px] rounded-full" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.08),transparent_70%)]" />
            </div>

            <Navbar isPublic={true} />

            {/* 1. Hero Section */}
            <section className="relative min-h-[90vh] sm:min-h-screen flex items-center justify-center pt-24 sm:pt-28 md:pt-32 pb-16 overflow-hidden">
                <motion.div style={{ y: yParallax }} className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?q=80&w=2070"
                        className="w-full h-full object-cover opacity-40 grayscale"
                        alt="Hero background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#02040a]/80 via-[#02040a]/20 to-[#02040a]" />
                </motion.div>

                <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center gap-3 px-5 sm:px-6 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl text-violet-400 text-[11px] sm:text-xs font-bold uppercase tracking-[0.28em] mb-10 md:mb-12"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                        </span>
                        Système de Management Événementiel
                    </motion.div>

                    <div className="mb-10 md:mb-12 relative max-w-5xl mx-auto">
                        <motion.h1
                            className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl font-bold tracking-tight leading-[1.05] sm:leading-[1] md:leading-[0.95] mb-6 md:mb-8 text-white uppercase italic"
                        >
                            {"Propulsez vos".split(" ").map((word, i) => (
                                <motion.span
                                    key={i}
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8, delay: i * 0.1 }}
                                    className="inline-block mr-2 sm:mr-4"
                                >
                                    {word}
                                </motion.span>
                            ))}
                            <br className="hidden sm:block" />
                            <motion.span 
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1, delay: 0.5, type: "spring" }}
                                className="text-violet-500 bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-violet-600 to-purple-800"
                            >
                                événements.
                            </motion.span>
                        </motion.h1>
                    </div>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4, duration: 1 }}
                        className="text-slate-400 text-sm sm:text-base md:text-xl max-w-2xl md:max-w-3xl mx-auto mb-10 md:mb-16 font-medium leading-relaxed px-2 sm:px-4"
                    >
                        Concevez, gérez et automatisez vos expériences avec la plateforme la plus performante du marché.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center mb-20 sm:mb-24 md:mb-32 items-center"
                    >
                        <MagneticButton>
                            <Link 
                                href="/discover" 
                                className="group relative bg-white text-black px-8 sm:px-10 md:px-12 py-4 sm:py-5 md:py-6 rounded-2xl font-bold uppercase tracking-widest text-[11px] sm:text-xs flex items-center gap-4 transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-white/10"
                            >
                                <Ticket className="w-5 h-5 text-violet-600" /> 
                                <span>Explorer l'agenda</span>
                            </Link>
                        </MagneticButton>

                        <MagneticButton>
                            <Link 
                                href="/register" 
                                className="group relative border border-white/10 bg-white/5 backdrop-blur-3xl px-8 sm:px-10 md:px-12 py-4 sm:py-5 md:py-6 rounded-2xl font-bold uppercase tracking-widest text-[11px] sm:text-xs flex items-center gap-4 hover:bg-white/10 transition-all"
                            >
                                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> 
                                <span>Lancer un projet</span>
                            </Link>
                        </MagneticButton>
                    </motion.div>

                    {/* Countdown */}
                    {nextEventDate && (
                        <motion.div
                            initial={{ opacity: 0, y: 60 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            className="relative max-w-3xl mx-auto px-4"
                        >
                            <div className="bg-slate-900/50 backdrop-blur-2xl border border-white/5 p-5 sm:p-6 md:p-10 rounded-[1.75rem] sm:rounded-[2rem] md:rounded-[2.5rem] grid grid-cols-2 md:flex justify-between md:justify-around items-center gap-5 md:gap-0 shadow-3xl">
                                {[
                                    { val: timeLeft.d, label: 'Jours' },
                                    { val: timeLeft.h, label: 'Heures' },
                                    { val: timeLeft.m, label: 'Minutes' },
                                    { val: timeLeft.s, label: 'Secondes' }
                                ].map((unit, i) => (
                                    <div key={i} className="text-center relative">
                                        <div className="text-2xl sm:text-4xl md:text-6xl font-bold tracking-tight text-white mb-1 md:mb-2">
                                            {String(unit.val).padStart(2, '0')}
                                        </div>
                                        <div className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{unit.label}</div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>
            </section>

            {/* 2. Types of Events */}
            <section className="py-16 sm:py-24 md:py-32 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-12 sm:mb-16 md:mb-24">
                        <motion.h2 
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            className="text-[10px] font-bold uppercase tracking-[0.4em] text-violet-500 mb-6"
                        >
                            Catégories
                        </motion.h2>
                        <motion.h3 
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight"
                        >
                            Tous vos univers <br />
                            <span className="text-slate-500">réunis en un seul lieu.</span>
                        </motion.h3>
                    </div>

                    <motion.div 
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.1 }
                            }
                        }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10"
                    >
                        {[
                            { icon: Music, title: "Concerts", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070", color: "violet" },
                            { icon: Mic, title: "Conférences", image: "https://images.unsplash.com/photo-1475721027785-f74dea9f268c?q=80&w=2070", color: "violet" },
                            { icon: Palette, title: "Festivals", image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=2070", color: "purple" },
                            { icon: Briefcase, title: "Corporate", image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2070", color: "emerald" },
                            { icon: GraduationCap, title: "Workshops", image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2070", color: "orange" },
                        ].map((item, idx) => (
                            <TypeCard
                                key={idx}
                                icon={item.icon}
                                title={item.title}
                                image={item.image}
                                color={item.color}
                            />
                        ))}
                        <motion.div 
                            variants={{
                                hidden: { opacity: 0, scale: 0.8 },
                                visible: { opacity: 1, scale: 1 }
                            }}
                            className="bg-gradient-to-br from-violet-600 to-violet-800 rounded-[2rem] p-8 sm:p-10 md:p-12 flex flex-col justify-center items-start relative overflow-hidden group h-[380px] sm:h-[420px] md:h-[450px] shadow-2xl"
                        >
                            <Sparkles className="w-16 h-16 text-white/20 mb-10 animate-pulse" />
                            <h4 className="text-4xl font-bold text-white mb-6 leading-tight uppercase italic font-black">Et bien plus encore...</h4>
                            <p className="text-white/60 mb-10 text-sm font-medium">Votre imagination est la seule limite. Lancez votre concept aujourd'hui.</p>
                            <Link href={route('register')} className="bg-white text-black px-10 py-4 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-slate-100 transition-colors shadow-xl">Démarrer</Link>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* 3. Features (Bento Grid) */}
            <section id="features" className="py-16 sm:py-24 md:py-32 bg-slate-900/10 border-y border-white/5 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12 sm:mb-16 md:mb-24 gap-10">
                        <div className="max-w-4xl">
                            <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-violet-500 mb-6">Plateforme</h2>
                            <h3 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight">
                                Des outils pro, <br /> 
                                <span className="text-slate-500">une gestion intuitive.</span>
                            </h3>
                        </div>
                    </div>

                    <motion.div 
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.1 }
                            }
                        }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-8"
                    >
                        <motion.div variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }} className="md:col-span-8 md:row-span-2">
                            <FeatureCard
                                icon={Ticket}
                                title="Billetterie Intelligente"
                                desc="Émission de pass sécurisés, gestion dynamique des tarifs et quotas automatisés."
                                className="h-full min-h-[400px]"
                            />
                        </motion.div>
                        {[
                            { icon: Calendar, title: "Gestion de Flux", desc: "Pilotez chaque étape de votre événement, du planning à la logistique.", span: "md:col-span-4" },
                            { icon: CreditCard, title: "Finances", desc: "Suivi des ventes en temps réel et virements automatiques sécurisés.", span: "md:col-span-4" },
                            { icon: BarChart3, title: "Analytiques", desc: "Visualisez l'engagement de votre audience avec des rapports détaillés.", span: "md:col-span-4" },
                            { icon: Megaphone, title: "Marketing", desc: "Outils de promotion intégrés et notifications ciblées pour votre audience.", span: "md:col-span-4" },
                            { icon: QrCode, title: "Accès Pro", desc: "Scan ultra-rapide via notre application mobile pour une entrée fluide.", span: "md:col-span-4" },
                        ].map((feat, idx) => (
                            <motion.div key={idx} variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }} className={feat.span}>
                                <FeatureCard
                                    icon={feat.icon}
                                    title={feat.title}
                                    desc={feat.desc}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Live Stats Banner */}
            <div className="bg-violet-600/10 border-y border-white/5 py-10 overflow-hidden flex whitespace-nowrap">
                <motion.div 
                    animate={{ x: [0, -1000] }}
                    transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
                    className="flex items-center gap-24"
                >
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center gap-24 text-[10px] font-bold uppercase tracking-[0.4em] text-white/40">
                            <span className="flex items-center gap-3"><Users className="w-5 h-5 text-violet-500" /> 500k+ Membres actifs</span>
                            <span className="flex items-center gap-3"><Calendar className="w-5 h-5 text-violet-500" /> 12k Événements mensuels</span>
                            <span className="flex items-center gap-3"><Star className="w-5 h-5 text-violet-500" /> 4.9/5 Satisfaction</span>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* 4. How It Works */}
            <section className="py-20 md:py-40 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-32 items-center">
                        <div className="relative">
                            <div className="mb-12 md:mb-20">
                                <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-violet-500 mb-6">Processus</h2>
                                <h3 className="text-3xl sm:text-5xl md:text-8xl font-bold tracking-tight leading-tight">
                                    De l'idée à <br />
                                    <span className="text-slate-800">la réussite.</span>
                                </h3>
                            </div>
                            <div className="space-y-4">
                                <Step
                                    number="01"
                                    title="Créez votre projet"
                                    desc="Utilisez notre assistant intelligent pour configurer votre événement en quelques minutes."
                                />
                                <Step
                                    number="02"
                                    title="Gérez vos ventes"
                                    desc="Activez votre billetterie et suivez vos revenus en temps réel sur votre dashboard."
                                />
                                <Step
                                    number="03"
                                    title="Accueillez vos invités"
                                    desc="Utilisez notre application de scan pour assurer une entrée fluide et sécurisée."
                                    isLast={true}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-8">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, type: "spring" }}
                            className="aspect-[3/4] rounded-[2.5rem] overflow-hidden mt-20 shadow-3xl bg-slate-900 border border-white/5 group"
                        >
                            <img src="https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=2070" className="w-full h-full object-cover grayscale brightness-50 contrast-125 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000" alt="Festival" />
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, type: "spring", delay: 0.2 }}
                            className="aspect-[3/4] rounded-[2.5rem] overflow-hidden shadow-3xl bg-slate-900 border border-white/5 group"
                        >
                            <img src="https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=2070" className="w-full h-full object-cover grayscale brightness-50 contrast-125 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000" alt="Conference" />
                        </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Upcoming Events */}
            {upcomingEvents.length > 0 && (
                <section id="upcoming" className="py-20 md:py-40 relative">
                    <div className="max-w-7xl mx-auto px-6">
                        <div className="flex flex-col md:flex-row justify-between items-end mb-12 md:mb-24 gap-8">
                            <div>
                                <h2 className="text-[10px] font-bold uppercase tracking-[0.4em] text-violet-500 mb-6 font-sans">Curations</h2>
                                <h3 className="text-3xl sm:text-5xl md:text-8xl font-bold tracking-tight leading-tight uppercase">
                                    Événements <br />
                                    <span className="text-slate-800">à ne pas manquer.</span>
                                </h3>
                            </div>
                            <Link href={route('home')} className="group flex items-center justify-center gap-4 px-8 md:px-10 py-4 md:py-5 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all w-full md:w-auto">
                                Explorer tout l'agenda <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                            </Link>
                        </div>
        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                            {upcomingEvents.map((event, idx) => (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <Link href={route('events.show', event.slug)} className="group">
                                        <div className="bg-slate-900/30 border border-white/5 rounded-[2.5rem] overflow-hidden hover:bg-slate-900/50 hover:border-white/10 transition-all duration-500 shadow-2xl">
                                        <div className="aspect-[4/3] relative overflow-hidden">
                                            <img
                                                src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                                                className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                                                alt={event.title}
                                            />
                                            <div className="absolute top-6 left-6 px-4 py-2 bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl text-[8px] font-bold uppercase tracking-widest">
                                                {event.category.name}
                                            </div>
                                        </div>
                                        <div className="p-10">
                                            <div className="flex items-center gap-3 text-[10px] text-violet-400 font-bold uppercase tracking-widest mb-6">
                                                <Calendar className="w-4 h-4" /> {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                                            </div>
                                            <h4 className="text-3xl font-bold text-white group-hover:text-violet-400 transition-colors tracking-tight leading-tight mb-8 min-h-[4rem]">
                                                {event.title}
                                            </h4>
                                            
                                            <div className="flex items-center justify-between pt-10 border-t border-white/5">
                                                <div className="text-3xl font-bold text-white tracking-tighter">{event.lowest_price}€ <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest ml-2">Accès</span></div>
                                                <div className="w-14 h-14 rounded-2xl bg-violet-600/10 text-violet-400 flex items-center justify-center group-hover:bg-violet-600 group-hover:text-white transition-all">
                                                    <ArrowRight className="w-6 h-6" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 7. Partners & Testimonials */}
            <section className="py-32 md:py-60 bg-white/[0.01]">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-24 md:mb-40">
                        <p className="text-[10px] font-black uppercase tracking-[0.6em] text-white/20 mb-12 md:mb-16 italic">Ecosystème de prestige</p>
                        <div className="flex flex-wrap justify-center items-center gap-10 md:gap-32 opacity-20 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-1000">
                            {['VOGUE', 'SPACE-X', 'META', 'FERRARI', 'NIKE', 'ADIDAS'].map(brand => (
                                <span key={brand} className="text-xl sm:text-3xl md:text-6xl font-serif font-black tracking-tighter decoration-violet-500 decoration-4">{brand}</span>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                        {[
                            {
                                text: "Eventify a transformé notre gestion de billetterie. L'automatisation des QR codes nous a fait gagner des heures à l'accueil.",
                                user: "Sarah Jenkins",
                                role: "CEO, Tech Summit Paris"
                            },
                            {
                                text: "La meilleure plateforme pour les organisateurs indépendants. Simple, beau et incroyablement efficace.",
                                user: "Marc Durand",
                                role: "Directeur Artistique"
                            }
                        ].map((review, i) => (
                            <motion.div 
                                key={i}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.2 }}
                                className="bg-white/[0.02] border border-white/5 p-8 md:p-16 rounded-[3rem] md:rounded-[4rem] relative group overflow-hidden hover:bg-white/[0.04] transition-all duration-700"
                            >
                                <Quote className="absolute -top-10 -right-10 w-32 h-32 md:w-48 md:h-48 text-violet-500/10 group-hover:text-violet-500/20 transition-all duration-700" />
                                <div className="flex gap-2 mb-8 md:mb-10">
                                    {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 md:w-5 md:h-5 fill-violet-500 text-violet-500" />)}
                                </div>
                                <p className="text-lg md:text-2xl font-medium text-white/50 leading-relaxed mb-10 md:mb-12 italic">"{review.text}"</p>
                                <div className="flex items-center gap-4 md:gap-6">
                                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-violet-500/20 flex items-center justify-center font-serif text-xl md:text-2xl text-violet-400">
                                        {review.user.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white text-base md:text-lg">{review.user}</div>
                                        <div className="text-[10px] text-white/20 uppercase tracking-[0.3em] mt-1">{review.role}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-32 md:py-60 bg-white/[0.01]">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="text-center mb-16 md:mb-24">
                        <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-violet-500 mb-8 italic">Intelligence</h2>
                        <h3 className="text-3xl sm:text-5xl md:text-7xl font-serif tracking-tighter uppercase">Questions <br /> <span className="text-white/20 italic">fréquentes.</span></h3>
                    </div>

                    <div className="space-y-4 md:space-y-6">
                        {[
                            { q: "Quels types d'événements puis-je organiser ?", a: "Absolument tout. Des concerts aux conférences mondiales, notre plateforme s'adapte à votre échelle." },
                            { q: "Comment fonctionne la billetterie ?", a: "Notre système génère des pass QR uniques envoyés instantanément par mail et accessibles sur votre compte." },
                            { q: "Quelles sont les commissions ?", a: "Nous croyons en la transparence. Une commission fixe minime par billet vendu, sans frais d'abonnement." },
                            { q: "Le support est-il disponible ?", a: "Notre équipe technique est à votre disposition 7j/7 pour assurer le succès de votre événement." }
                        ].map((item, i) => (
                            <motion.details 
                                key={i}
                                className="group bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden"
                            >
                                <summary className="flex items-center justify-between p-6 md:p-8 cursor-pointer list-none">
                                    <span className="text-sm md:text-lg font-bold tracking-tight">{item.q}</span>
                                    <Plus className="w-5 h-5 text-violet-500 group-open:rotate-45 transition-transform" />
                                </summary>
                                <div className="p-6 md:p-8 pt-0 text-slate-400 leading-relaxed text-xs md:text-sm font-medium">
                                    {item.a}
                                </div>
                            </motion.details>
                        ))}
                    </div>
                </div>
            </section>

            {/* 8. Final CTA */}
            <section className="py-20 md:py-40 relative overflow-hidden">
                <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                    >
                        <h2 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-8 md:mb-12 leading-tight tracking-tight">
                            Propulsez votre <br />
                            <span className="text-violet-500">prochain événement.</span>
                        </h2>
                        <p className="text-lg md:text-xl text-slate-400 mb-12 md:mb-16 max-w-2xl mx-auto font-medium px-4">
                            Rejoignez la communauté des organisateurs qui redéfinissent l'expérience événementielle.
                        </p>

                        <div className="flex justify-center">
                            <Link href={route('register')} className="group relative px-10 md:px-14 py-5 md:py-7 bg-white text-black rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-white/10 w-full sm:w-auto">
                                <div className="relative z-10 text-[10px] md:text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-4">
                                    Commencer l'aventure <MoveRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                                </div>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="pt-20 md:pt-40 pb-10 md:pb-20 border-t border-white/5 relative z-10 bg-[#02040a]">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 md:gap-20 mb-20 md:mb-32">
                        <div className="col-span-1 sm:col-span-2">
                            <div className="flex items-center gap-3 mb-6 md:mb-8">
                                <Zap className="w-6 h-6 md:w-8 md:h-8 text-violet-500 fill-violet-500" />
                                <span className="font-bold uppercase tracking-tighter text-xl md:text-2xl text-white">Eventify</span>
                            </div>
                            <p className="max-w-xs text-slate-500 text-xs md:text-sm font-medium leading-relaxed mb-6 md:mb-10">
                                La plateforme intelligente pour créer et découvrir des moments d'exception partout dans le monde.
                            </p>
                            <div className="flex gap-6 md:gap-8">
                                {['Twitter', 'Instagram', 'LinkedIn'].map(social => (
                                    <a key={social} href="#" className="text-[10px] font-bold uppercase tracking-widest text-slate-600 hover:text-violet-400 transition-colors">{social}</a>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-6 md:mb-8">Produit</h5>
                            <ul className="space-y-3 md:space-y-4">
                                {['Découvrir', 'Organiser', 'Billetterie', 'Tarifs'].map(link => (
                                    <li key={link}><Link href="#" className="text-sm text-slate-500 hover:text-white transition-colors font-medium">{link}</Link></li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-6 md:mb-8">Légal</h5>
                            <ul className="space-y-3 md:space-y-4">
                                {['Conditions', 'Confidentialité', 'Cookies', 'Sécurité'].map(link => (
                                    <li key={link}><Link href="#" className="text-sm text-slate-500 hover:text-white transition-colors font-medium">{link}</Link></li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-center pt-8 md:pt-12 border-t border-white/5 gap-6 md:gap-8 text-center md:text-left">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-700">© 2026 Eventify. Tous droits réservés.</p>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-700 italic">Fait avec passion à Paris</div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// End of file
