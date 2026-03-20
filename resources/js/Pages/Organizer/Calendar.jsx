import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Calendar as CalendarIcon, ArrowLeft, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Calendar({ organizer, events }) {
    // Basic calendar logic for a "Yearly Overview"
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const eventsByMonth = events.reduce((acc, event) => {
        const month = new Date(event.start).getMonth();
        if (!acc[month]) acc[month] = [];
        acc[month].push(event);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-background">
            <Head title={`${organizer.name} | Event Calendar`} />

            <div className="max-w-[1400px] mx-auto px-6 py-20">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-20">
                    <div>
                        <Link
                            href={route('organizers.show', organizer.id)}
                            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Profile
                        </Link>
                        <h1 className="text-6xl font-serif">
                            Event <span className="text-primary italic">Timeline</span> <br />
                            <span className="text-muted-foreground">Orchestration 2026</span>
                        </h1>
                    </div>
                    <div className="p-8 premium-card flex flex-col items-center gap-2">
                        <CalendarIcon className="w-6 h-6 text-primary" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Live Sync Active</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {months.map((month, index) => {
                        const monthEvents = eventsByMonth[index] || [];
                        const hasEvents = monthEvents.length > 0;

                        return (
                            <motion.div
                                key={month}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                className={`premium-card p-6 min-h-[300px] flex flex-col ${!hasEvents ? 'opacity-40 grayscale pointer-events-none' : ''}`}
                            >
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-xl font-serif">{month}</h3>
                                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{monthEvents.length} Events</span>
                                </div>

                                <div className="space-y-3 flex-1">
                                    {monthEvents.map(event => (
                                        <Link
                                            key={event.id}
                                            href={route('events.show', event.slug)}
                                            className="block p-4 rounded-2xl bg-foreground/[0.03] hover:bg-primary hover:text-primary-foreground transition-all group"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-foreground/5 flex flex-col items-center justify-center shrink-0 group-hover:bg-white/10">
                                                    <span className="text-[8px] font-bold uppercase leading-none">{new Date(event.start).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                                                    <span className="text-lg font-bold font-serif leading-none">{new Date(event.start).getDate()}</span>
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold line-clamp-1">{event.title}</h4>
                                                    <p className="text-[10px] uppercase tracking-widest opacity-60 mt-1">{event.category}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                    {!hasEvents && (
                                        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20">
                                            <Zap className="w-8 h-8 mb-2" />
                                            <p className="text-[10px] font-bold uppercase tracking-widest">No Signals</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
