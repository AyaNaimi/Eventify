import PublicLayout from '@/Layouts/PublicLayout';
import { Head } from '@inertiajs/react';
import EventCard from '@/Components/EventCard';
import Skeleton from '@/Components/Skeleton';
import { Search, Filter, Sparkles, TrendingUp, Zap, MapPin, Calendar, Flame } from 'lucide-react';
import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';

export default function Index({ auth, events, categories, filters }) {
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    const handleSearch = (val) => {
        setSearch(val);
        router.get(route('events.index'), { search: val, category: selectedCategory }, { preserveState: true, preserveScroll: true, replace: true });
    };

    const handleCategory = (id) => {
        const newCat = selectedCategory == id ? '' : id;
        setSelectedCategory(newCat);
        router.get(route('events.index'), { search, category: newCat }, { preserveState: true, preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title="Explore Events" />

            <div className="relative pt-20 pb-12 overflow-hidden">
                {/* Background Innovation: Dynamic Glows */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] -z-10 animate-pulse" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] -z-10 " />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Hero Section - Redesigned */}
                    <div className="flex flex-col items-center text-center mb-20">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8 animate-bounce-slow">
                            <Zap className="w-4 h-4 fill-current" /> Next-Gen Event Management
                        </div>
                        <h1 className="text-4xl sm:text-6xl md:text-8xl font-black mb-8 leading-[0.9] tracking-tighter">
                            <span className="text-white">UNLEASH THE </span><br />
                            <span className="text-gradient drop-shadow-[0_0_30px_rgba(99,102,241,0.5)]">FUTURE</span>
                        </h1>
                        <p className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto font-medium leading-relaxed">
                            A decentralized-inspired platform for discovering world-class experience.
                            Where technology meets community.
                        </p>

                        <div className="mt-12 flex flex-wrap justify-center gap-8">
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-bold text-white">12k+</span>
                                <span className="text-slate-500 text-sm uppercase">Tickets Sold</span>
                            </div>
                            <div className="w-px h-12 bg-white/5" />
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-bold text-white">450+</span>
                                <span className="text-slate-500 text-sm uppercase">Active Events</span>
                            </div>
                            <div className="w-px h-12 bg-white/5" />
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-bold text-white">98%</span>
                                <span className="text-slate-500 text-sm uppercase">Satisfaction</span>
                            </div>
                        </div>
                    </div>

                    {/* Innovation: Category Chips with Icons */}
                    <div className="flex flex-wrap justify-center gap-3 mb-12">
                        <button
                            onClick={() => handleCategory('')}
                            className={`px-6 py-3 rounded-2xl border transition-all duration-300 flex items-center gap-2 font-medium ${!selectedCategory ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                        >
                            <Sparkles className="w-4 h-4" /> All Pulse
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => handleCategory(cat.id)}
                                className={`px-6 py-3 rounded-2xl border transition-all duration-300 flex items-center gap-2 font-medium ${selectedCategory == cat.id ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                            >
                                <span className="text-lg opacity-70">#</span>
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    {/* Search Bar - Sleeker */}
                    <div className="relative max-w-4xl mx-auto mb-20 group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
                        <div className="relative flex items-center bg-slate-900/90 border border-white/10 rounded-[2rem] p-2 pr-6">
                            <div className="pl-6 pr-4">
                                <Search className="text-slate-500 w-6 h-6" />
                            </div>
                            <input
                                type="text"
                                placeholder="Looking for something specific? Search the pulse..."
                                className="bg-transparent border-0 focus:ring-0 text-white text-lg w-full py-4 placeholder:text-slate-600"
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-slate-500 text-xs">
                                <kbd>⌘</kbd> K
                            </div>
                        </div>
                    </div>

                    {/* Section Label: Trending Pulse */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="flex items-center gap-2 text-white font-bold text-xl uppercase tracking-tighter">
                            <div className="relative">
                                <Flame className="w-6 h-6 text-orange-500" />
                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-ping" />
                            </div>
                            Trending Experiences
                        </div>
                        <div className="flex-grow h-px bg-gradient-to-r from-white/10 to-transparent" />
                    </div>

                    {/* Events Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {loading ? (
                            [...Array(6)].map((_, i) => (
                                <div key={i} className="glass-card p-0 border-0 bg-transparent overflow-hidden h-[450px]">
                                    <Skeleton className="h-48 rounded-t-2xl rounded-b-none" />
                                    <div className="p-5 space-y-4">
                                        <Skeleton className="h-8 w-3/4" />
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-5/6" />
                                        <div className="pt-4 space-y-2">
                                            <Skeleton className="h-4 w-1/2" />
                                            <Skeleton className="h-4 w-1/2" />
                                        </div>
                                        <Skeleton className="h-12 w-full mt-4 rounded-xl" />
                                    </div>
                                </div>
                            ))
                        ) : events.data.length > 0 ? (
                            events.data.map(event => (
                                <EventCard key={event.id} event={event} />
                            ))
                        ) : (
                            <div className="col-span-full text-center py-20 glass-card">
                                <Sparkles className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-white">No events found</h3>
                                <p className="text-slate-400">Try adjusting your filters or search terms.</p>
                            </div>
                        )}
                    </div>
                    {/* Pagination */}
                    {events.links.length > 3 && (
                        <div className="mt-12 flex justify-center gap-2">
                            {/* Pagination logic here */}
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
