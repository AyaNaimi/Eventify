import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Calendar, MapPin, Users, Heart, ArrowRight } from 'lucide-react';
import GlassCard from './GlassCard';

const EventCard = ({ event }) => {
    const [isWishlisted, setIsWishlisted] = useState(event.is_wishlisted);
    const { post } = useForm();

    const toggleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsWishlisted(!isWishlisted);
        post(route('events.wishlist', event.slug), {
            preserveScroll: true,
            onError: () => setIsWishlisted(isWishlisted)
        });
    };

    return (
        <GlassCard className="flex flex-col h-full group overflow-hidden p-0 border-0 bg-transparent relative hover:shadow-[0_0_40px_rgba(139,92,246,0.25)] transition-shadow duration-500">
            <div className="relative h-56 overflow-hidden rounded-t-[2rem]">
                <img
                    src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Animated gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

                <div className="absolute top-5 left-5 flex flex-col gap-2">
                    <div className="flex gap-2">
                        <span className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-purple-700/90 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full shadow-2xl shadow-purple-500/30 border border-purple-400/30">
                            {event.category?.name}
                        </span>
                        {event.views > 50 && (
                            <span className="px-4 py-1.5 bg-gradient-to-r from-orange-500 to-orange-600/90 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full shadow-2xl shadow-orange-500/30 border border-orange-400/30 animate-pulse">
                                🔥 Trending
                            </span>
                        )}
                    </div>
                    {event.lowest_price > 0 ? (
                        <span className="px-4 py-1.5 bg-white/10 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full border border-white/20 w-fit">
                            ${event.lowest_price}+
                        </span>
                    ) : (
                        <span className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600/90 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full shadow-lg shadow-emerald-500/20 border border-emerald-400/30 w-fit font-bold">
                            ✨ FREE PASS
                        </span>
                    )}
                </div>

                <button
                    onClick={toggleWishlist}
                    className={`absolute top-5 right-5 p-2.5 rounded-full backdrop-blur-xl transition-all duration-300 border ${
                        isWishlisted
                            ? 'bg-gradient-to-r from-rose-500 to-pink-600 border-rose-400/50 text-white scale-110 shadow-lg shadow-rose-500/30'
                            : 'bg-white/5 border-white/20 text-white hover:bg-white/15 hover:border-white/30'
                    }`}
                >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
            </div>

            <div className="p-6 flex flex-col flex-grow rounded-t-none border-t-0 border-white/5 -mt-8 relative z-10">
                <h3 className="text-xl pt-4 font-black text-white mb-3 line-clamp-1 group-hover:text-purple-300 transition-colors tracking-tight">
                    {event.title}
                </h3>

                <p className="text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {event.description}
                </p>

                <div className="flex items-center justify-between mb-8 mt-auto pt-4 border-t border-white/5">
                    <div className="flex items-center text-slate-400 text-[10px] font-black uppercase tracking-widest gap-4">
                        <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                            <span className="line-clamp-1">{event.location.split(',')[0]}</span>
                        </div>
                    </div>
                    {event.views > 20 && (
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-purple-500/20">
                            <div className="w-1 h-1 rounded-full bg-purple-400 animate-pulse" />
                            <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter">Live</span>
                        </div>
                    )}
                </div>

                <Link
                    href={route('events.show', event.slug)}
                    className="group/btn overflow-hidden relative text-center text-[10px] py-4 rounded-2xl font-black uppercase tracking-widest bg-gradient-to-br from-purple-600 via-purple-600 to-cyan-500 shadow-[0_10px_25px_rgba(139,92,246,0.4)] hover:shadow-[0_15px_35px_rgba(139,92,246,0.6)] transition-all hover:scale-105 active:scale-95"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        Discover Event <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 skew-x-[-20deg]" />
                </Link>
            </div>
        </GlassCard>
    );
};

export default EventCard;
