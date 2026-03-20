import React from 'react';
import Navbar from '@/Components/Navbar';
import { Head } from '@inertiajs/react';
import CustomCursor from '@/Components/CustomCursor';
import { motion, AnimatePresence } from 'framer-motion';

export default function Authenticated({ user, header, children }) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white selection:bg-purple-500/30 overflow-x-hidden">
            {/* Decorative background elements */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-1/4 -left-96 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-1/4 -right-96 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
            </div>

            <CustomCursor />
            <Navbar auth={{ user }} />

            <div className="pt-24 md:pt-32">
                {header && (
                    <header className="mb-20 relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-transparent to-cyan-600/5 pointer-events-none" />
                        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 relative">
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            >
                                {header}
                            </motion.div>
                        </div>
                    </header>
                )}

                <main>
                    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 pb-40">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                        >
                            {children}
                        </motion.div>
                    </div>
                </main>
            </div>

            <footer className="py-20 border-t border-purple-500/10 opacity-50">
                <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest italic text-white/40">Eventify Node v2.6 // Genesis Core</span>
                    <div className="flex gap-10">
                        {['Systems', 'Protocols', 'Identity'].map(i => (
                            <span key={i} className="text-[9px] font-black uppercase tracking-[0.3em] hover:text-purple-400 transition-colors cursor-pointer">{i}</span>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}
