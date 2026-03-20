import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { Ticket, Calendar, QrCode, Heart, Sparkles, MapPin, Zap, MessageSquare, Download, Users, ChevronRight, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import MagneticButton from '@/Components/MagneticButton';

export default function Participant({ auth, myRegistrations, stats, suggestedEvents, followedOrganizers, followedEvents }) {
    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-baseline w-full gap-8">
                    <div className="space-y-1">
                        <span className="text-violet-400 text-xs font-bold uppercase tracking-widest">Tableau de Bord</span>
                        <h1 className="text-3xl font-extrabold text-white tracking-tight">Mon Espace Personnel</h1>
                    </div>
                </div>
            }
        >
            <Head title="Tableau de Bord" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    
                    {/* --- LEFT: MAIN FEED --- */}
                    <div className="lg:col-span-8 space-y-16">
                        
                        {/* STATS STRIP */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'Billets', value: stats.upcoming_count, icon: Ticket, color: 'violet' },
                                { label: 'Favoris', value: stats.wishlist_count, icon: Heart, color: 'pink' },
                                { label: 'Suivis', value: followedOrganizers?.length || 0, icon: Users, color: 'emerald' },
                                { label: 'Statut', value: 'Actif', icon: Zap, color: 'yellow' }
                            ].map((stat, i) => (
                                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 hover:bg-white/[0.07] transition-all group">
                                    <div className={`w-10 h-10 rounded-xl bg-${stat.color}-500/10 flex items-center justify-center`}>
                                        <stat.icon className={`w-5 h-5 text-${stat.color}-400 group-hover:scale-110 transition-transform`} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{stat.label}</p>
                                        <p className="text-xl font-bold text-white tracking-tight">{stat.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* UPCOMING TICKETS */}
                        <section className="space-y-8">
                            <div className="flex items-center justify-between px-2">
                                <div className="flex items-center gap-3">
                                    <div className="h-6 w-1 bg-violet-500 rounded-full" />
                                    <h3 className="text-lg font-bold text-white tracking-tight">Mes Billets à Venir</h3>
                                </div>
                            </div>

                        <div className="space-y-6">
                            {myRegistrations.length === 0 ? (
                                <div className="p-16 rounded-2xl border border-white/5 bg-white/[0.02] text-center space-y-4">
                                    <QrCode className="w-10 h-10 mx-auto text-slate-700" />
                                    <p className="text-slate-400 font-medium">Aucun billet actif détecté.</p>
                                    <Link href="/discover" className="inline-block px-6 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold uppercase tracking-widest rounded-lg transition-all">Découvrir des événements</Link>
                                </div>
                            ) : (
                                myRegistrations.map(reg => (
                                    <motion.div 
                                        key={reg.id}
                                        whileHover={{ y: -2 }}
                                        className="p-6 rounded-2xl bg-slate-900/50 border border-white/10 hover:border-violet-500/30 transition-all flex flex-col md:flex-row items-center gap-6 group"
                                    >
                                        <div className="w-32 h-32 rounded-[2rem] overflow-hidden shrink-0 border border-white/10 grayscale group-hover:grayscale-0 transition-all duration-700">
                                            <img src={reg.event.image_path ? `/storage/${reg.event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7ad05a4b125a?q=80&w=1080'} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-violet-400 text-[10px] font-bold uppercase tracking-wider">{reg.event.category?.name}</span>
                                                <div className="w-1 h-1 rounded-full bg-white/20" />
                                                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">{new Date(reg.event.date).toLocaleDateString('fr-FR')}</span>
                                            </div>
                                            <h4 className="text-xl font-bold text-white tracking-tight">{reg.event.title}</h4>
                                            <div className="flex items-center gap-6 text-slate-500">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider">{reg.event.start_time}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider truncate max-w-[150px]">{reg.event.location}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <Link href={route('tickets.show', reg.id)}>
                                                <button className="px-6 py-3 bg-white text-black rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg hover:bg-slate-200 transition-colors">
                                                    Voir le Billet <QrCode className="w-3.5 h-3.5" />
                                                </button>
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                {/* --- RIGHT: SIDEBAR --- */}
                <div className="lg:col-span-4 space-y-16">
                    
                    {/* SIDEBAR FEED */}
                    <section className="space-y-8">
                        <div className="flex items-center gap-3 px-2">
                            <div className="h-6 w-1 bg-pink-500 rounded-full" />
                            <h3 className="text-lg font-bold text-white tracking-tight">Dernières Activités</h3>
                        </div>
                        
                        <div className="space-y-4">
                            {followedEvents.slice(0, 3).map(event => (
                                <Link key={event.id} href={route('events.show', event.slug)} className="block p-6 rounded-[2.5rem] bg-white/5 border border-white/5 hover:bg-white/10 transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 grayscale group-hover:grayscale-0 transition-all">
                                            <img src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7ad05a4b125a?q=80&w=1080'} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[9px] font-bold text-violet-400 uppercase tracking-widest mb-1">{event.organizer.name}</p>
                                            <h5 className="text-sm font-bold text-white truncate group-hover:text-violet-400 transition-colors">{event.title}</h5>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-white/10 ml-auto group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </Link>
                            ))}
                            {followedEvents.length === 0 && (
                                <p className="text-white/20 text-[10px] uppercase font-black tracking-widest text-center py-10">Follow organizers to receive pulses.</p>
                            )}
                        </div>
                    </section>

                    {/* SUGGESTED */}
                    <section className="p-8 rounded-2xl bg-violet-600 border border-violet-500 space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[60px]" />
                        <div className="relative z-10 space-y-4">
                            <Sparkles className="w-6 h-6 text-white" />
                            <h4 className="text-2xl font-bold text-white leading-tight tracking-tight">Curation Recommandée</h4>
                            <p className="text-white/80 text-sm leading-relaxed">Basé sur vos préférences et vos participations précédentes.</p>
                            <Link href="/discover">
                                <button className="w-full py-3 bg-white text-violet-600 font-bold uppercase tracking-widest text-[10px] rounded-xl shadow-lg hover:bg-slate-100 transition-all">
                                    Explorer de nouveaux horizons
                                </button>
                            </Link>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
);
}
