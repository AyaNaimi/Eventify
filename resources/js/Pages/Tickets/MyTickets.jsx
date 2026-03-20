import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head } from '@inertiajs/react';
import NFTTicketCard from '@/Components/NFTTicketCard';
import { motion } from 'framer-motion';

export default function MyTickets() {
    // Mock Data for Visualization
    const tickets = [
        {
            id: 1,
            title: 'Neon Nights Festival',
            date: '2026-06-15',
            location: 'Cyber Arena, Tokyo',
            image: 'https://images.unsplash.com/photo-1470229722913-7ea051229294',
            status: 'pre'
        },
        {
            id: 2,
            title: 'Tech Innovators Summit',
            date: 'Today',
            location: 'Grand Hall',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
            status: 'live'
        },
        {
            id: 3,
            title: 'Legacy Concert 2025',
            date: '2025-12-31',
            location: 'Old Stadium',
            image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4',
            status: 'post'
        }
    ];

    return (
        <PublicLayout>
            <Head title="My Digital Assets" />

            <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto min-h-screen">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-16 text-center"
                >
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tighter">
                        MY <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-400">ASSETS</span>
                    </h1>
                    <p className="text-slate-400 max-w-xl mx-auto">
                        Your collection of dynamic access tokens and memorable proof-of-attendance protocols.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
                    {tickets.map((ticket, i) => (
                        <motion.div
                            key={ticket.id}
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.2 }}
                        >
                            <NFTTicketCard event={ticket} status={ticket.status} />
                            <div className="text-center mt-6">
                                <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                                    {ticket.status === 'pre' && 'Locked • Reveal in 14d'}
                                    {ticket.status === 'live' && 'Active • Scan Now'}
                                    {ticket.status === 'post' && 'Vaulted • Permanent'}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </PublicLayout>
    );
}

