import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Lock, Trophy, Clock, MapPin, Share2 } from 'lucide-react';

export default function NFTTicketCard({ event, status = 'pre' }) {
    const [isFlipped, setIsFlipped] = useState(false);

    // Variants for different states
    const containerVariants = {
        pre: {
            background: "linear-gradient(135deg, #4f46e5 0%, #0f172a 100%)",
            borderColor: "rgba(99, 102, 241, 0.5)",
            boxShadow: "0 0 30px rgba(99, 102, 241, 0.2)"
        },
        live: {
            background: "linear-gradient(135deg, #059669 0%, #0f172a 100%)", // Emerald to dark
            borderColor: "#10b981",
            boxShadow: "0 0 50px rgba(16, 185, 129, 0.4)"
        },
        post: {
            background: "linear-gradient(135deg, #d97706 0%, #0f172a 100%)", // Gold to dark
            borderColor: "#f59e0b",
            boxShadow: "0 0 30px rgba(245, 158, 11, 0.2)"
        }
    };

    return (
        <div className="perspective-1000 w-full max-w-sm mx-auto h-[500px] cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
            <motion.div
                className="relative w-full h-full rounded-3xl transition-all duration-500 transform-style-3d"
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
            >
                {/* FRONT SIDE */}
                <div className="absolute inset-0 backface-hidden rounded-3xl overflow-hidden glass-premium border-2 flex flex-col"
                    style={{
                        borderColor: containerVariants[status].borderColor,
                        boxShadow: containerVariants[status].boxShadow
                    }}>

                    {/* Dynamic Holographic Overlay for 'Pre' state */}
                    {status === 'pre' && (
                        <div className="absolute inset-0 opacity-30 bg-gradient-to-tr from-transparent via-white/20 to-transparent z-10 pointer-events-none animate-shimmer"
                            style={{ backgroundSize: '200% 200%' }} />
                    )}

                    {/* Image Area */}
                    <div className="h-3/5 w-full relative overflow-hidden">
                        <img
                            src={event.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30'}
                            alt="Event Visual"
                            className={`w-full h-full object-cover transition-all duration-700 ${status === 'post' ? 'grayscale sepia' : ''}`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-transparent to-transparent" />

                        {/* Status Badge */}
                        <div className="absolute top-4 left-4 px-3 py-1 rounded-full backdrop-blur-md border border-white/20 text-xs font-black uppercase tracking-widest text-white shadow-lg flex items-center gap-2">
                            {status === 'pre' && <><Lock className="w-3 h-3" /> Locked Asset</>}
                            {status === 'live' && <><span className="w-2 h-2 rounded-full bg-green-500 animate-ping" /> Live Access</>}
                            {status === 'post' && <><Trophy className="w-3 h-3 text-yellow-400" /> Collectible</>}
                        </div>
                    </div>

                    {/* Ticket Details */}
                    <div className="flex-1 p-6 relative z-20 flex flex-col justify-between bg-midnight-950/80 backdrop-blur-xl">
                        <div>
                            <h2 className="text-2xl font-black text-white leading-none mb-2">{event.title}</h2>
                            <div className="flex items-center gap-4 text-slate-400 text-xs font-mono uppercase">
                                <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {event.date}</div>
                                <div className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {event.location}</div>
                            </div>
                        </div>

                        {/* Action Area */}
                        <div className="w-full">
                            {status === 'pre' ? (
                                <div className="w-full py-3 rounded-xl border border-dashed border-cyan-500/30 bg-cyan-500/10 text-cyan-400 flex items-center justify-center gap-2 font-mono text-xs">
                                    <Lock className="w-4 h-4" />
                                    Identity Encrypted
                                </div>
                            ) : status === 'live' ? (
                                <div className="w-full py-3 rounded-xl bg-white text-black font-black text-center uppercase tracking-widest shadow-[0_0_20px_rgba(255,255,255,0.3)] animate-pulse">
                                    Tap to Scan
                                </div>
                            ) : (
                                <div className="w-full py-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 flex items-center justify-center gap-2 font-mono text-xs">
                                    <Share2 className="w-4 h-4" />
                                    Share Memory
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* BACK SIDE (QR & Metadata) */}
                <div
                    className="absolute inset-0 backface-hidden rounded-3xl overflow-hidden glass-premium border-2 flex flex-col items-center justify-center p-8 bg-midnight-950"
                    style={{
                        transform: "rotateY(180deg)",
                        borderColor: containerVariants[status].borderColor
                    }}
                >
                    {status === 'pre' ? (
                        <div className="text-center space-y-4 opacity-50">
                            <Lock className="w-16 h-16 mx-auto text-slate-600" />
                            <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">Code Reveals 24h Before or at venue</p>
                        </div>
                    ) : status === 'live' ? (
                        <div className="text-center space-y-6">
                            <div className="p-4 bg-white rounded-2xl shadow-xl">
                                <QrCode className="w-32 h-32 text-black" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-white font-black text-xl tracking-widest">A4 - ROW 2</p>
                                <p className="text-emerald-400 font-mono text-xs">Dynamic ID: #8X99-LIVE</p>
                            </div>
                            <div className="bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full text-xs font-bold uppercase animate-pulse">
                                Gate Open
                            </div>
                        </div>
                    ) : (
                        <div className="text-center space-y-4">
                            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-[0_0_30px_rgba(250,204,21,0.4)]">
                                <Trophy className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Event POAP #402</h3>
                            <p className="text-slate-400 text-xs leading-relaxed">
                                This NFT certifies your attendance at {event.title}. It is now a permanent part of your digital collection.
                            </p>
                            <button className="px-6 py-2 rounded-full border border-white/20 hover:bg-white/10 transition-colors text-xs uppercase tracking-widest">
                                View on Blockchain
                            </button>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

