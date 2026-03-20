import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { QrCode, Calendar, MapPin, Search, CheckCircle2, XCircle, Loader2, ShieldCheck, Zap, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/Components/ThemeProvider';

export default function Staff({ auth, assignedEvents, stats }) {
    const [selectedEvent, setSelectedEvent] = useState(assignedEvents.length > 0 ? assignedEvents[0] : null);
    const [scanToken, setScanToken] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const [result, setResult] = useState(null);
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!selectedEvent || !scanToken) return;
        setIsVerifying(true);
        setResult(null);
        try {
            const response = await window.axios.post(route('staff.verify'), {
                qr_token: scanToken, event_id: selectedEvent.id
            });
            setResult({ type: 'success', message: response.data.message, user: response.data.user, ticket: response.data.type });
            setScanToken('');
        } catch (error) {
            setResult({ type: 'error', message: error.response?.data?.message || 'Vérification échouée', user: error.response?.data?.user, time: error.response?.data?.time });
        } finally { setIsVerifying(false); }
    };

    const card = `border rounded-3xl shadow-lg ${isDark ? 'bg-slate-900/80 border-white/5' : 'bg-white border-black/8'}`;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-[#06b6d4] mb-1">Mode Opérationnel</p>
                        <h2 className={`font-black text-3xl tracking-tighter uppercase italic ${isDark ? 'text-white' : 'text-gray-900'}`}>Staff Terminal</h2>
                    </div>
                    <div className="flex gap-3">
                        <Link href={route('lost-and-found.staff')}
                            className={`px-4 py-2.5 rounded-2xl border flex items-center gap-2 transition-all text-xs font-black uppercase tracking-widest ${isDark ? 'bg-white/5 border-white/5 text-slate-400 hover:text-white' : 'bg-black/5 border-black/8 text-gray-500 hover:text-gray-900'}`}>
                            <Search className="w-4 h-4" /> Objets trouvés
                        </Link>
                        <Link href={route('kiosk.scanner')}
                            className="px-4 py-2.5 rounded-2xl border flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90"
                            style={{ background: 'linear-gradient(135deg,#06b6d4,#0f766e)', borderColor: 'rgba(6,182,212,0.3)', boxShadow: '0 8px 20px rgba(6,182,212,0.2)' }}>
                            <QrCode className="w-4 h-4" /> Kiosk Mode
                        </Link>
                        <div className={`px-4 py-2.5 rounded-2xl border flex items-center gap-2 ${isDark ? 'bg-white/5 border-white/5' : 'bg-black/5 border-black/8'}`}>
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-white' : 'text-gray-900'}`}>En service</span>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Staff Terminal" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left: Events + Stats */}
                <div className="space-y-5">
                    <div className={`${card} p-6`}>
                        <h3 className={`text-xs font-black uppercase tracking-widest mb-5 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <Calendar className="w-4 h-4 text-[#06b6d4]" />
                            Événements assignés
                        </h3>
                        <div className="space-y-3">
                            {assignedEvents.map(event => (
                                <button key={event.id} onClick={() => setSelectedEvent(event)}
                                    className={`w-full p-4 rounded-2xl text-left transition-all border text-xs font-bold ${selectedEvent?.id === event.id
                                            ? 'text-white border-transparent shadow-lg'
                                            : isDark
                                                ? 'bg-white/5 border-white/5 text-slate-400 hover:border-white/10'
                                                : 'bg-black/3 border-black/8 text-gray-500 hover:border-black/15'
                                        }`}
                                    style={selectedEvent?.id === event.id
                                        ? { background: 'linear-gradient(135deg,#06b6d4,#0f766e)', boxShadow: '0 8px 20px rgba(6,182,212,0.25)' }
                                        : {}}>
                                    <p className="truncate font-black">{event.title}</p>
                                    <div className={`flex items-center gap-2 mt-2 opacity-60 text-[10px] ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                                        <MapPin className="w-3 h-3" />
                                        {event.location}
                                    </div>
                                </button>
                            ))}
                            {assignedEvents.length === 0 && (
                                <p className={`text-xs italic text-center py-6 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Aucun événement assigné.</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className={`${card} p-5`} style={{ borderColor: 'rgba(6,182,212,0.15)', background: isDark ? 'rgba(6,182,212,0.04)' : 'rgba(6,182,212,0.03)' }}>
                            <p className="text-[10px] font-black text-[#06b6d4] uppercase tracking-widest mb-1">Scans Total</p>
                            <h4 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.total_scans}</h4>
                        </div>
                        <div className={`${card} p-5`} style={{ borderColor: 'rgba(16,185,129,0.15)', background: isDark ? 'rgba(16,185,129,0.04)' : 'rgba(16,185,129,0.03)' }}>
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Succès</p>
                            <h4 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>100%</h4>
                        </div>
                    </div>
                </div>

                {/* Main: Scanner */}
                <div className="lg:col-span-2 space-y-5">
                    <div className={`${card} p-10 text-center relative overflow-hidden`}>
                        {/* Accent top bar */}
                        <div className="absolute top-0 left-0 w-full h-px"
                            style={{ background: 'linear-gradient(90deg, transparent, #06b6d4 30%, #0f766e 70%, transparent)' }} />

                        <div className="max-w-md mx-auto space-y-8">
                            <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center mx-auto border group transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-black/5 border-black/10'}`}>
                                <QrCode className={`w-12 h-12 transition-colors ${isVerifying ? 'text-[#06b6d4] animate-pulse' : (isDark ? 'text-slate-500 group-hover:text-white' : 'text-gray-400 group-hover:text-gray-900')}`} />
                            </div>

                            <div className="space-y-2">
                                <h2 className={`text-3xl font-black uppercase tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}>Scanner de Tickets</h2>
                                <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Entrez le token ou utilisez un lecteur externe</p>
                            </div>

                            <form onSubmit={handleVerify} className="space-y-4">
                                <input
                                    type="text"
                                    className={`w-full border-2 rounded-2xl p-5 text-center text-xl font-mono uppercase tracking-widest focus:outline-none transition-all ${isDark
                                        ? 'bg-black/40 border-white/10 text-white placeholder:text-slate-700 focus:border-[#06b6d4]/50'
                                        : 'bg-black/3 border-black/10 text-gray-900 placeholder:text-gray-300 focus:border-[#06b6d4]/50'
                                        }`}
                                    placeholder="SCAN-OR-TYPE-TOKEN"
                                    value={scanToken}
                                    onChange={e => setScanToken(e.target.value.toUpperCase())}
                                    disabled={!selectedEvent || isVerifying}
                                    autoFocus
                                />
                                <button type="submit"
                                    disabled={!scanToken || isVerifying || !selectedEvent}
                                    className="w-full py-5 flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white rounded-2xl transition-all disabled:opacity-40 hover:opacity-90 active:scale-95"
                                    style={{ background: 'linear-gradient(135deg,#06b6d4,#0f766e)', boxShadow: '0 12px 30px rgba(6,182,212,0.25)' }}>
                                    {isVerifying
                                        ? <><Loader2 className="w-5 h-5 animate-spin" /> Vérification...</>
                                        : <><Zap className="w-4 h-4" /> Valider le ticket</>
                                    }
                                </button>
                            </form>

                            <AnimatePresence mode="wait">
                                {result && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.96 }}
                                        className={`p-8 rounded-3xl border-2 ${result.type === 'success'
                                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                            : 'bg-red-500/10 border-red-500/20 text-red-400'
                                            }`}
                                    >
                                        <div className="flex items-center justify-center gap-3 mb-4">
                                            {result.type === 'success' ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
                                            <h3 className="text-xl font-black uppercase tracking-tighter">{result.message}</h3>
                                        </div>
                                        {result.user && (
                                            <div className="space-y-1">
                                                <p className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-white' : 'text-gray-900'}`}>{result.user}</p>
                                                <p className="text-xs opacity-70 font-mono italic">
                                                    {result.type === 'success' ? `Pass: ${result.ticket}` : `Utilisé le: ${result.time}`}
                                                </p>
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Recent scans */}
                    <div className={`${card} p-6`}>
                        <h3 className={`text-xs font-black uppercase tracking-widest mb-5 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <Activity className="w-4 h-4 text-[#06b6d4]" />
                            Historique récent
                        </h3>
                        <div className="space-y-3">
                            {stats.recent_scans.map(scan => (
                                <div key={scan.id} className={`flex items-center justify-between p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.02] border-black/5'}`}>
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                            <ShieldCheck className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className={`text-sm font-bold leading-none mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{scan.user?.name || 'Participant'}</p>
                                            <p className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{scan.event?.title || 'Événement inconnu'}</p>
                                        </div>
                                    </div>
                                    <p className={`text-[10px] font-mono tracking-tighter ${isDark ? 'text-slate-400' : 'text-gray-400'}`}>
                                        {new Date(scan.attended_at).toLocaleTimeString()}
                                    </p>
                                </div>
                            ))}
                            {stats.recent_scans.length === 0 && (
                                <p className={`text-center py-8 text-[10px] font-black uppercase tracking-widest italic ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                                    Aucun scan enregistré pour l'instant.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

