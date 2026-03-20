import React from 'react';
import Navbar from '@/Components/Navbar';
import { Head, usePage } from '@inertiajs/react';
import CustomCursor from '@/Components/CustomCursor';
import { motion } from 'framer-motion';

export default function PublicLayout({ children }) {
    const { auth } = usePage().props;
    
    return (
        <div className="min-h-screen bg-[#050505] text-white selection:bg-violet-500/30 overflow-x-hidden">
            <CustomCursor />
            <Navbar auth={auth} isPublic={true} />

            <main className="pt-24 md:pt-32">
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 pb-40"
                >
                    {children}
                </motion.div>
            </main>

            <footer className="py-20 border-t border-white/5 opacity-40">
                <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <span className="text-xl font-serif font-black tracking-tighter uppercase text-white">Eventify</span>
                        <div className="w-[1px] h-4 bg-white/10" />
                        <span className="text-white/40 text-[10px] uppercase tracking-widest italic">Genesis Experience</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
