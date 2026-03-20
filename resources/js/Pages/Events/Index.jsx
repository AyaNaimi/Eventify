import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { 
    Search, Filter, Calendar, MapPin, ArrowRight, Star, 
    ChevronDown, SlidersHorizontal, Zap, LayoutGrid, List,
    Sparkles, Clock, Globe, Ticket
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import Navbar from '@/Components/Navbar';
import CustomCursor from '@/Components/CustomCursor';
import MagneticText from '@/Components/MagneticText';
import MagneticButton from '@/Components/MagneticButton';

export default function Index({ auth, events, categories, filters }) {
    const { data, setData, get, processing } = useForm({
        search: filters.search || '',
        category: filters.category || '',
        sort: filters.sort || 'latest',
    });

    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const { scrollY } = useScroll();
    const yHero = useTransform(scrollY, [0, 500], [0, 150]);

    const handleSearch = (e) => {
        e.preventDefault();
        get(route('home'), { preserveState: true });
    };

    const handleCategoryChange = (catId) => {
        setData('category', catId === data.category ? '' : catId);
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (data.search !== filters.search || data.category !== filters.category || data.sort !== filters.sort) {
                get(route('home'), { 
                    preserveState: true,
                    replace: true 
                });
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [data.search, data.category, data.sort]);

    return (
        <div className="min-h-screen bg-[#050505] text-white selection:bg-violet-500/30 overflow-x-hidden">
            <Head title="Découvrir | Architecture d'Événements" />
            <CustomCursor />
            <Navbar isPublic={true} />

            {/* Background Architecture */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-500/10 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
            </div>

            {/* Hero Header */}
            <header className="relative pt-52 pb-32 overflow-hidden">
                <motion.div style={{ y: yHero }} className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-20">
                        <div className="max-w-4xl">
                            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight mb-12">
                                Découvrez des <br />
                                <span className="text-violet-500">expériences uniques.</span>
                            </h1>
                        </div>
                        <div className="hidden lg:block pb-6">
                            <p className="text-white/30 text-sm max-w-[280px] font-medium leading-relaxed uppercase tracking-tighter">
                                Navigation à travers les strates de la culture contemporaine et des expériences immersives.
                            </p>
                        </div>
                    </div>

                    {/* Search & Intelligence */}
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="relative z-20"
                    >
                        <form onSubmit={handleSearch} className="group relative max-w-5xl">
                            <div className="absolute inset-0 bg-white/5 blur-2xl rounded-[3rem] opacity-0 group-focus-within:opacity-100 transition-opacity duration-1000" />
                            <div className="relative flex items-center bg-white/[0.03] border border-white/10 rounded-[2.5rem] p-3 backdrop-blur-3xl focus-within:border-white/20 transition-all duration-700">
                                <Search className="w-8 h-8 ml-10 text-white/10 group-focus-within:text-violet-400 transition-colors" />
                                <input 
                                    type="text"
                                    placeholder="Rechercher un événement..."
                                    className="flex-1 bg-transparent border-none focus:ring-0 px-8 py-6 text-xl placeholder:text-white/20 font-medium"
                                    value={data.search}
                                    onChange={e => setData('search', e.target.value)}
                                />
                                <MagneticButton strength={0.2}>
                                    <button 
                                        type="submit"
                                        className="bg-white text-black px-12 py-6 rounded-[1.8rem] text-[10px] font-black uppercase tracking-[0.3em] hover:bg-violet-500 hover:text-white transition-all active:scale-95 shadow-2xl"
                                    >
                                        Séquencer
                                    </button>
                                </MagneticButton>
                            </div>
                        </form>
                    </motion.div>
                </motion.div>
            </header>

            <main className="max-w-7xl mx-auto px-6 pb-60 relative z-10">
                {/* Visual Separator */}
                <div className="h-px w-full bg-gradient-to-r from-transparent via-white/5 to-transparent mb-32" />

                {/* Filters Strata */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-12 mb-32">
                    <div className="flex flex-wrap gap-4">
                        {[{ id: '', name: 'Global' }, ...categories].map((cat, idx) => (
                            <motion.button
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={cat.id || 'all'}
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`group relative px-8 py-4 rounded-2xl text-[9px] font-black uppercase tracking-[0.4em] transition-all overflow-hidden ${
                                    (data.category == cat.id)
                                        ? 'text-white'
                                        : 'text-white/30 hover:text-white'
                                }`}
                            >
                                <span className="relative z-10">{cat.name}</span>
                                <AnimatePresence>
                                    {data.category == cat.id && (
                                        <motion.div
                                            layoutId="active-cat"
                                            className="absolute inset-0 bg-violet-600 shadow-[0_0_30px_rgba(139,92,246,0.5)] rounded-2xl"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                        />
                                    )}
                                </AnimatePresence>
                                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </motion.button>
                        ))}
                    </div>

                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-4 group cursor-pointer">
                            <span className="text-[9px] font-black uppercase tracking-widest text-white/20 group-hover:text-violet-400 transition-colors">Trier par:</span>
                            <select 
                                className="bg-transparent border-none text-[9px] font-black uppercase tracking-[0.3em] text-white/60 focus:ring-0 cursor-pointer hover:text-white transition-colors p-0"
                                value={data.sort}
                                onChange={e => setData('sort', e.target.value)}
                            >
                                <option value="latest" className="bg-black">Chronologie</option>
                                <option value="popular" className="bg-black">Intensité</option>
                            </select>
                        </div>
                        
                        <div className="flex bg-white/5 p-1.5 rounded-[1.2rem] border border-white/5">
                            {[
                                { id: 'grid', icon: LayoutGrid },
                                { id: 'list', icon: List }
                            ].map(btn => (
                                <button 
                                    key={btn.id}
                                    onClick={() => setViewMode(btn.id)}
                                    className={`p-3 rounded-xl transition-all ${viewMode === btn.id ? 'bg-white text-black shadow-xl' : 'text-white/20 hover:text-white'}`}
                                >
                                    <btn.icon size={16} />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content Strata */}
                <div className={viewMode === 'grid' 
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24" 
                    : "space-y-12"
                }>
                    {events.data.length > 0 ? (
                        events.data.map((event, index) => (
                            <motion.div
                                key={event.id}
                                initial={{ opacity: 0, scale: 0.98 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.05, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            >
                                <Link 
                                    href={route('events.show', event.slug)}
                                    className={`group block relative transition-all duration-700 ${
                                        viewMode === 'grid' 
                                            ? '' 
                                            : 'bg-white/[0.02] border border-white/5 rounded-[2.5rem] flex flex-col md:flex-row items-center p-6 hover:bg-white/[0.05]'
                                    }`}
                                >
                                    {/* Visual Core */}
                                    <div className={`relative overflow-hidden ${
                                        viewMode === 'grid' 
                                            ? 'aspect-[4/5] rounded-[3.5rem] mb-10' 
                                            : 'w-full md:w-80 aspect-[16/10] rounded-[2rem]'
                                    }`}>
                                        <img 
                                            src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                                            alt={event.title}
                                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-[1.5s] ease-out"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                                        
                                        {/* Status Metadata */}
                                        <div className="absolute top-8 left-8 flex flex-col gap-2">
                                            <div className="px-5 py-2 bg-black/40 backdrop-blur-3xl border border-white/10 rounded-full text-[8px] font-black uppercase tracking-[0.3em] w-fit">
                                                {event.category.name}
                                            </div>
                                            {event.lowest_price === 0 && (
                                                <div className="px-5 py-2 bg-violet-500 text-white rounded-full text-[8px] font-black uppercase tracking-[0.3em] w-fit shadow-[0_0_20px_rgba(139,92,246,0.5)]">
                                                    Accès Libre
                                                </div>
                                            )}
                                        </div>

                                        {/* Price Floating */}
                                        <div className="absolute bottom-8 right-8">
                                            <div className="bg-white text-black px-6 py-3 rounded-2xl text-lg font-serif italic shadow-2xl">
                                                {event.lowest_price > 0 ? `${event.lowest_price}€` : 'Gratuit'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Information Core */}
                                    <div className={viewMode === 'grid' ? 'px-4' : 'flex-1 md:pl-12'}>
                                        <div className="flex items-center gap-4 text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mb-6">
                                            <span className="text-violet-400 group-hover:text-violet-300 transition-colors">
                                                {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                            </span>
                                            <div className="w-1 h-1 rounded-full bg-white/10" />
                                            <span>{event.location}</span>
                                        </div>
                                        <h3 className="text-3xl md:text-4xl font-serif font-black uppercase tracking-tighter mb-8 group-hover:text-violet-400 transition-colors leading-[0.9] max-w-[90%]">
                                            {event.title}
                                        </h3>
                                        
                                        <div className="flex items-center gap-6">
                                            <div className="flex -space-x-3 opacity-30 group-hover:opacity-100 transition-opacity">
                                                {[1,2,3].map(i => (
                                                    <div key={i} className="w-8 h-8 rounded-full border-2 border-black bg-white/10 flex items-center justify-center text-[8px] font-bold">
                                                        U{i}
                                                    </div>
                                                ))}
                                            </div>
                                            <span className="text-[9px] font-black uppercase tracking-widest text-white/20 group-hover:text-white/40 transition-colors">
                                                +{Math.floor(Math.random() * 50)} Archivés
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* Structural Reveal */}
                                    <div className="absolute bottom-0 right-0 p-8 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-700 ease-out">
                                        <MagneticButton strength={0.3}>
                                            <div className="w-20 h-20 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.2)]">
                                                <ArrowRight className="w-8 h-8" />
                                            </div>
                                        </MagneticButton>
                                    </div>
                                </Link>
                            </motion.div>
                        ))
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full py-60 text-center"
                        >
                            <Zap className="w-16 h-16 text-white/5 mx-auto mb-10 animate-pulse" />
                            <h3 className="text-4xl font-serif uppercase text-white/10 mb-6">Fréquence Non Identifiée</h3>
                            <p className="text-white/5 text-[10px] font-black uppercase tracking-[0.6em]">Affinement requis des paramètres de recherche</p>
                            <button 
                                onClick={() => setData({ search: '', category: '', sort: 'latest' })}
                                className="mt-12 text-violet-400 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
                            >
                                Réinitialiser le Signal
                            </button>
                        </motion.div>
                    )}
                </div>

                {/* Navigation Strata (Pagination) */}
                {events.links.length > 3 && (
                    <div className="mt-60 flex justify-center items-center gap-4">
                        {events.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url}
                                className={`group relative px-8 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all overflow-hidden border ${
                                    link.active 
                                        ? 'bg-white text-black border-white shadow-[0_0_40px_rgba(255,255,255,0.1)]' 
                                        : 'bg-transparent border-white/5 text-white/20 hover:border-white/20 hover:text-white'
                                } ${!link.url && 'opacity-10 pointer-events-none'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </main>

            {/* Terminal Footer */}
            <footer className="py-32 border-t border-white/5 relative z-10 overflow-hidden">
                <div className="absolute inset-0 bg-black/80 backdrop-blur-3xl" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-12">
                        <div className="flex items-center gap-10">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10 italic">Core Terminal</span>
                            <div className="h-px w-20 bg-white/5" />
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/10">Architecture v2.6.0</span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/5">© 2026 Eventify Genesis. Protocoles sécurisés.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
