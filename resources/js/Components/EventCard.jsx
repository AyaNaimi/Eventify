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
            onError: () => setIsWishlisted(isWishlisted) // Revert on error
        });
    };

    return (
        <GlassCard className="flex flex-col h-full group overflow-hidden p-0 border-0 bg-transparent relative hover:shadow-[0_0_40px_rgba(79,70,229,0.15)] transition-shadow duration-500">
            <div className="relative h-56 overflow-hidden rounded-t-[2rem]">
                <img
                    src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Innovation Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

                <div className="absolute top-5 left-5 flex flex-col gap-2">
                    <div className="flex gap-2">
                        <span className="px-4 py-1.5 bg-indigo-600/90 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full shadow-2xl border border-white/10">
                            {event.category?.name}
                        </span>
                        {event.views > 50 && (
                            <span className="px-4 py-1.5 bg-orange-500/90 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full shadow-2xl border border-white/10 animate-pulse">
                                🔥 Explosive
                            </span>
                        )}
                    </div>
                    {event.lowest_price > 0 ? (
                        <span className="px-4 py-1.5 bg-white/10 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full border border-white/10 w-fit">
                            ${event.lowest_price}+
                        </span>
                    ) : (
                        <span className="px-4 py-1.5 bg-emerald-500/90 backdrop-blur-xl text-white text-[10px] uppercase font-black tracking-widest rounded-full border border-white/10 w-fit">
                            FREE PASS
                        </span>
                    )}
                </div>

                <button
                    onClick={toggleWishlist}
                    className={`absolute top-5 right-5 p-2.5 rounded-full backdrop-blur-xl transition-all duration-300 border ${isWishlisted ? 'bg-pink-500 border-pink-400 text-white scale-110' : 'bg-white/5 border-white/10 text-white hover:bg-white/20'
                        }`}
                >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
            </div>

            <div className="p-6 flex flex-col flex-grow glass-card rounded-t-none border-t-0 border-white/10 -mt-8 relative z-10 backdrop-blur-2xl">
                <h3 className="text-2xl font-black text-white mb-3 line-clamp-1 group-hover:text-indigo-400 transition-colors tracking-tight">
                    {event.title}
                </h3>

                <p className="text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {event.description}
                </p>

                <div className="flex items-center justify-between mb-8 mt-auto pt-4 border-t border-white/5">
                    <div className="flex items-center text-slate-400 text-[10px] font-black uppercase tracking-widest gap-4">
                        <div className="flex items-center">
                            <Calendar className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="flex items-center">
                            <MapPin className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                            <span className="line-clamp-1">{event.location.split(',')[0]}</span>
                        </div>
                    </div>
                    {event.views > 20 && (
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/5">
                            <div className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse" />
                            <span className="text-[9px] text-slate-500 font-black uppercase tracking-tighter shimmer">Trending</span>
                        </div>
                    )}
                </div>

                <Link
                    href={route('events.show', event.slug)}
                    className="btn-premium group/btn overflow-hidden relative text-center text-[10px] py-4 rounded-2xl font-black uppercase tracking-widest bg-gradient-to-br from-indigo-600 to-purple-700 shadow-[0_10px_20px_rgba(79,70,229,0.3)] hover:shadow-[0_15px_30px_rgba(79,70,229,0.5)] transition-all"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        Experience Now <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 skew-x-[-20deg]" />
                </Link>
            </div>
        </GlassCard>
    );
};

export default EventCard;
