import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Calendar, Users, Globe, Twitter, Instagram, ArrowRight, Star, Heart, Share2, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Show({ organizer, events, isFollowing, auth }) {
    const { post, processing } = useForm();

    const handleFollow = () => {
        post(route('organizers.follow', organizer.id), {
            preserveScroll: true
        });
    };

    const brandColor = organizer.brand_color || '#D4AF37';

    return (
        <div className="min-h-screen bg-background">
            <Head title={`${organizer.name} | Organizer Profile`} />

            {/* Premium Header/Cover */}
            <div className="relative h-[450px] w-full overflow-hidden">
                <div
                    className="absolute inset-0 opacity-20 blur-3xl"
                    style={{ backgroundColor: brandColor }}
                />
                {organizer.cover_photo ? (
                    <img
                        src={`/storage/${organizer.cover_photo}`}
                        className="w-full h-full object-cover"
                        alt="Cover"
                    />
                ) : (
                    <div className="w-full h-full bg-foreground/[0.03] flex items-center justify-center">
                        <Star className="w-24 h-24 text-foreground/5" />
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
            </div>

            <div className="max-w-7xl mx-auto px-6 -mt-32 relative z-10">
                <div className="flex flex-col md:flex-row gap-12 items-start">
                    {/* Left Column: Organizer Info */}
                    <div className="w-full md:w-80 shrink-0">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="premium-card p-8 pt-40 text-center"
                        >
                            <div className="w-32 h-32 mx-auto -mt-28 rounded-3xl border-4 border-background overflow-hidden bg-muted shadow-2xl relative group">
                                {organizer.avatar ? (
                                    <img src={`/storage/${organizer.avatar}`} className="w-full h-full object-cover" alt={organizer.name} />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-4xl font-serif text-muted-foreground bg-foreground/5">
                                        {organizer.name.charAt(0)}
                                    </div>
                                )}
                            </div>

                            <h1 className="mt-6 text-3xl font-serif font-bold tracking-tight">{organizer.name}</h1>
                            <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold mt-2">Professional Organizer</p>

                            <div className="flex items-center justify-center gap-6 mt-8">
                                <div className="text-center">
                                    <p className="text-xl font-bold">{organizer.followers_count || 0}</p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Followers</p>
                                </div>
                                <div className="w-px h-8 bg-border" />
                                <div className="text-center">
                                    <p className="text-xl font-bold">{events.length}</p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Events</p>
                                </div>
                            </div>

                            <div className="mt-10 space-y-3">
                                {auth.user?.id !== organizer.id && (
                                    <button
                                        onClick={handleFollow}
                                        disabled={processing}
                                        className="w-full luxe-button disabled:opacity-50"
                                        style={{ backgroundColor: isFollowing ? 'transparent' : brandColor, borderColor: brandColor, borderWidth: isFollowing ? '1px' : '0px', color: isFollowing ? brandColor : 'white' }}
                                    >
                                        {isFollowing ? 'Following' : 'Follow Organizer'}
                                    </button>
                                )}
                                <Link
                                    href={route('organizers.calendar', organizer.id)}
                                    className="w-full luxe-outline block text-center py-3 text-sm"
                                >
                                    View Schedule
                                </Link>
                            </div>

                            {organizer.bio && (
                                <p className="mt-8 text-sm text-muted-foreground leading-relaxed">
                                    {organizer.bio}
                                </p>
                            )}

                            <div className="flex justify-center gap-4 mt-8 pt-8 border-t border-border/50">
                                {organizer.website_url && (
                                    <a href={organizer.website_url} target="_blank" className="p-2 rounded-xl bg-foreground/5 hover:bg-foreground/10 transition-colors">
                                        <Globe className="w-5 h-5" />
                                    </a>
                                )}
                                <button className="p-2 rounded-xl bg-foreground/5 hover:bg-foreground/10 transition-colors">
                                    <Share2 className="w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column: Events Grid */}
                    <div className="flex-1 space-y-8 pb-20">
                        <div className="flex items-center justify-between">
                            <h2 className="text-4xl font-serif">Curated <span className="text-muted-foreground italic">Portfolio</span></h2>
                            <div className="flex gap-2">
                                <span className="px-3 py-1 bg-primary/5 rounded-full text-[10px] font-bold uppercase tracking-widest text-primary border border-primary/10">Active Nexus</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {events.map((event, i) => (
                                <motion.div
                                    key={event.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                >
                                    <Link href={route('events.show', event.slug)} className="group">
                                        <div className="premium-card overflow-hidden h-full flex flex-col">
                                            <div className="h-48 relative overflow-hidden">
                                                <img
                                                    src={event.image_path ? `/storage/${event.image_path}` : 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=1080'}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                    alt={event.title}
                                                />
                                                <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                                                    {new Date(event.date).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <div className="p-8 flex-1 flex flex-col justify-between">
                                                <div>
                                                    <h3 className="text-2xl font-serif mb-3 group-hover:text-primary transition-colors">{event.title}</h3>
                                                    <div className="flex items-center gap-3 text-sm text-muted-foreground mb-6">
                                                        <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {event.location}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between pt-6 border-t border-border/50">
                                                    <span className="text-xl font-bold">${event.ticket_price}</span>
                                                    <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all">
                                                        <ArrowRight className="w-5 h-5" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                            {events.length === 0 && (
                                <div className="col-span-full py-20 text-center premium-card border-dashed">
                                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-10" />
                                    <p className="text-muted-foreground uppercase tracking-widest font-bold text-xs">No active signals in this frequency</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
