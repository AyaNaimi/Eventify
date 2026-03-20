import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Star, Send, User, Trash2, ShieldCheck, Sparkles, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ReviewSection({ event, reviews = [], isRegistered, auth }) {
    const { data, setData, post, processing, reset, errors } = useForm({
        rating: 5,
        comment: '',
    });

    const [hoverRating, setHoverRating] = useState(0);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('events.reviews.store', event.slug || event.id), {
            onSuccess: () => reset(),
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                
                {/* --- SUBMIT REVIEW (If registered) --- */}
                {isRegistered && (
                    <div className="lg:col-span-4 self-start">
                        <div className="p-8 rounded-2xl bg-slate-900/50 border border-white/10 relative overflow-hidden">
                            <div className="space-y-1 mb-6">
                                <h4 className="text-xl font-bold text-white tracking-tight">Donner votre avis</h4>
                                <p className="text-slate-400 text-sm">Partagez votre expérience avec la communauté.</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Note</label>
                                    <div className="flex gap-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onMouseEnter={() => setHoverRating(star)}
                                                onMouseLeave={() => setHoverRating(0)}
                                                onClick={() => setData('rating', star)}
                                                className="transition-all"
                                            >
                                                <Star 
                                                    className={`w-6 h-6 transition-all duration-200 ${
                                                        (hoverRating || data.rating) >= star 
                                                        ? 'fill-amber-400 text-amber-400' 
                                                        : 'text-slate-700 hover:text-slate-500'
                                                    }`} 
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Commentaire</label>
                                    <textarea
                                        value={data.comment}
                                        onChange={e => setData('comment', e.target.value)}
                                        className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-4 text-white text-sm placeholder:text-slate-600 focus:border-violet-500 transition-colors min-h-[120px] resize-none"
                                        placeholder="Votre avis sur cet événement..."
                                    />
                                    {errors.comment && <p className="text-red-500 text-xs mt-1">{errors.comment}</p>}
                                </div>

                                <button 
                                    disabled={processing}
                                    className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold uppercase tracking-widest text-[10px] rounded-xl transition-all shadow-lg"
                                >
                                    {processing ? 'Envoi...' : 'Publier l\'avis'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* --- REVIEW FEED --- */}
                <div className={`${isRegistered ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-6`}>
                    {reviews.length === 0 ? (
                        <div className="p-12 border border-white/5 bg-slate-900/20 rounded-2xl text-center flex flex-col items-center gap-4">
                            <MessageCircle className="w-10 h-10 text-slate-700" />
                            <p className="text-slate-400 font-medium">Aucun avis pour le moment.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <AnimatePresence mode="popLayout">
                                {reviews.map((review, index) => (
                                    <motion.div
                                        key={review.id}
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: index * 0.05 }}
                                        className="p-6 rounded-2xl bg-white/5 border border-white/10 relative group hover:bg-white/[0.07] transition-all"
                                    >
                                        <div className="flex items-start justify-between mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 group-hover:scale-110 transition-transform">
                                                    <img 
                                                        src={`https://ui-avatars.com/api/?name=${review.user.name}&background=6366f1&color=fff`} 
                                                        className="w-full h-full object-cover transition-all"
                                                        alt={review.user.name}
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <h5 className="text-white font-bold text-sm tracking-tight">{review.user.name}</h5>
                                                    <div className="flex gap-0.5">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'}`} />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                                {new Date(review.created_at).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                        <p className="text-slate-300 text-sm leading-relaxed">
                                            "{review.comment}"
                                        </p>
                                        
                                        {/* Badges/Social Proof on review */}
                                        {review.is_verified && (
                                            <div className="mt-6 flex items-center gap-4">
                                                <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-2">
                                                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                                                    <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">Participant Vérifié</span>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
