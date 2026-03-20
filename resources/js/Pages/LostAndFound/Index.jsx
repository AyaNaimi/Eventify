import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, useForm } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Upload, Tag, Calendar, AlertCircle, CheckCircle2, ChevronRight, HelpCircle, Trash2 } from 'lucide-react';

export default function Index({ myLostItems, events }) {
    const [isReporting, setIsReporting] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const { data, setData, post, patch, delete: destroy, processing, errors, reset } = useForm({
        title: '',
        description: '',
        category: '',
        event_id: '',
        image: null,
        status: 'reported'
    });

    const categories = ['Electronics', 'Wallets/Bags', 'Keys', 'Clothing', 'ID/Documents', 'Others'];

    const openEdit = (item) => {
        setEditingItem(item);
        setData({
            title: item.title,
            description: item.description || '',
            category: item.category,
            event_id: item.event_id || '',
            status: item.status
        });
        setIsReporting(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            patch(route('lost-items.update', editingItem.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('lost-and-found.store-lost'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to purge this record from the Nexus?')) {
            destroy(route('lost-items.destroy', id));
        }
    };

    const markAsReturned = (id) => {
        post(route('lost-and-found.mark-returned'), {
            id: id,
            type: 'lost'
        });
    };

    const closeModal = () => {
        reset();
        setEditingItem(null);
        setIsReporting(false);
    };

    return (
        <PublicLayout>
            <Head title="AI Lost & Found Matchmaking" />

            <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto min-h-screen">
                {/* HERO HEADER */}
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-black uppercase tracking-widest mb-6"
                    >
                        <Search className="w-4 h-4" /> Smart Matchmaking Engine
                    </motion.div>
                    <h1 className="text-4xl md:text-7xl font-black text-white mb-6 tracking-tighter">
                        LOST <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-cyan-400">&</span> FOUND
                    </h1>
                    <p className="text-slate-400 max-w-xl mx-auto mb-10">
                        Our AI analyzes item characteristics and visual data to reconnect forgotten belongings with their owners in seconds.
                    </p>

                    <button
                        onClick={() => setIsReporting(true)}
                        className="btn-premium py-4 px-10 text-sm font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(139,92,246,0.3)] hover:scale-105 active:scale-95 transition-all"
                    >
                        Report Lost Item
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* STATUS DASHBOARD */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Active Inquiries</h2>
                            <span className="text-slate-500 text-xs font-mono">{myLostItems.length} Tracking</span>
                        </div>

                        <div className="space-y-4">
                            {myLostItems.length > 0 ? myLostItems.map((item) => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    className="glass-panel p-6 border-l-4 overflow-hidden relative group"
                                    style={{ borderLeftColor: item.status === 'matched' ? '#10b981' : item.status === 'returned' ? '#6b7280' : '#6366f1' }}
                                >
                                    {(item.status === 'matched' || item.status === 'returned') && (
                                        <div className="absolute top-0 left-12 p-4 bg-emerald-500/10 border-b border-x border-emerald-500/20 rounded-b-3xl z-10">
                                            <CheckCircle2 className={`${item.status === 'returned' ? 'text-slate-500' : 'text-emerald-500 animate-pulse'} w-5 h-5`} />
                                        </div>
                                    )}

                                    {/* Action Toolbar */}
                                    <div className="absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 z-20">
                                        <button
                                            onClick={() => openEdit(item)}
                                            className="p-2.5 bg-cyan-500/20 hover:bg-cyan-500 border border-white/5 hover:border-cyan-400 rounded-xl text-slate-300 hover:text-white transition-all shadow-xl"
                                            title="Edit Inquiry"
                                        >
                                            <Tag className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="p-2.5 bg-red-500/20 hover:bg-red-500 border border-white/5 hover:border-red-400 rounded-xl text-red-400 hover:text-white transition-all shadow-xl"
                                            title="Purge Record"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="flex flex-col md:flex-row gap-6 items-start">
                                        {item.image_path ? (
                                            <img src={`/storage/${item.image_path}`} className="w-24 h-24 rounded-2xl object-cover border border-white/10" alt="" />
                                        ) : (
                                            <div className="w-24 h-24 rounded-2xl bg-white/5 flex items-center justify-center border border-dashed border-white/10">
                                                <HelpCircle className="text-slate-600 w-10 h-10" />
                                            </div>
                                        )}

                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-400 border border-white/5">
                                                    {item.category}
                                                </span>
                                                <span className="text-slate-600 text-[10px] uppercase font-mono">{new Date(item.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                                            <p className="text-slate-400 text-sm mb-4 line-clamp-1">{item.description}</p>

                                            <div className="flex flex-wrap gap-4">
                                                <div className={`flex items-center gap-2 text-xs font-black uppercase tracking-wider ${item.status === 'matched' ? 'text-emerald-400' : item.status === 'returned' ? 'text-slate-500' : 'text-cyan-400'}`}>
                                                    <span className={`w-2 h-2 rounded-full ${item.status === 'matched' ? 'bg-emerald-500 animate-ping' : item.status === 'returned' ? 'bg-slate-600' : 'bg-cyan-500 animate-pulse'}`} />
                                                    {item.status === 'reported' ? 'AI Analyzing' : item.status === 'matched' ? 'Match Found!' : 'Mission Accomplished'}
                                                </div>
                                                {item.event && (
                                                    <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                                                        <MapPin className="w-3.5 h-3.5" /> {item.event.title}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {item.status === 'matched' && (
                                            <div className="flex flex-col gap-2 w-full md:w-auto">
                                                <button className="px-6 py-3 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-cyan-500/30 transition-all">
                                                    Contact Staff
                                                </button>
                                                <button
                                                    onClick={() => markAsReturned(item.id)}
                                                    className="px-6 py-3 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500/30 transition-all"
                                                >
                                                    Item Received
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )) : (
                                <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
                                    <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                                    <p className="text-slate-500 font-medium">No lost items reported in your logs.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* SIDEBAR TIPS */}
                    <div className="space-y-6">
                        <div className="glass-panel p-8 bg-gradient-to-br from-cyan-600/10 to-transparent border-cyan-500/20">
                            <h3 className="text-white font-black uppercase mb-4 tracking-wider flex items-center gap-2">
                                <Search className="w-5 h-5 text-cyan-400" /> AI Insights
                            </h3>
                            <p className="text-slate-400 text-sm leading-relaxed mb-6">
                                Provide clear photos of your lost item. Our visual matching system uses vector geometry to compare textures and logos.
                            </p>
                            <ul className="space-y-4">
                                {[
                                    'Upload Multiple Angles',
                                    'Mention Unique Scuffs/Marks',
                                    'Select Precise Events'
                                ].map((tip, i) => (
                                    <li key={i} className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-widest">
                                        <ChevronRight className="w-4 h-4 text-cyan-500" /> {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL: REPORT FORM (CREATE/EDIT) */}
            <AnimatePresence>
                {isReporting && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => closeModal()}
                            className="absolute inset-0 bg-midnight-950/80 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.9, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            className="relative w-full max-w-2xl bg-midnight-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden"
                        >
                            <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">
                                <div className="space-y-2">
                                    <h2 className="text-3xl font-black text-white tracking-tight uppercase">
                                        {editingItem ? 'Refine Declaration' : 'Loss Declaration'}
                                    </h2>
                                    <p className="text-slate-400 text-sm">Detailed inputs fuel our matching accuracy.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Item Name</label>
                                        <input
                                            type="text"
                                            className="w-full glass-input"
                                            placeholder="e.g. Blue iPhone 15"
                                            value={data.title}
                                            onChange={e => setData('title', e.target.value)}
                                            required
                                        />
                                        {errors.title && <p className="text-red-500 text-[10px] uppercase font-bold">{errors.title}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Category</label>
                                        <select
                                            className="w-full glass-input"
                                            value={data.category}
                                            onChange={e => setData('category', e.target.value)}
                                            required
                                        >
                                            <option value="">Select Pulse</option>
                                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Location/Event</label>
                                        <select
                                            className="w-full glass-input"
                                            value={data.event_id}
                                            onChange={e => setData('event_id', e.target.value)}
                                        >
                                            <option value="">Unknown</option>
                                            {events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
                                        </select>
                                    </div>
                                    {!editingItem && (
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Visual Proof</label>
                                            <input
                                                type="file"
                                                className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-cyan-600 file:text-white hover:file:bg-cyan-500 cursor-pointer"
                                                onChange={e => setData('image', e.target.files[0])}
                                            />
                                        </div>
                                    )}
                                    {editingItem && (
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Status</label>
                                            <select
                                                className="w-full glass-input"
                                                value={data.status}
                                                onChange={e => setData('status', e.target.value)}
                                            >
                                                <option value="reported">Reported (Analyzing)</option>
                                                <option value="matched">Matched (Found)</option>
                                                <option value="returned">Returned (Handover Complete)</option>
                                            </select>
                                        </div>
                                    )}
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Distinguishing Features</label>
                                        <textarea
                                            className="w-full glass-input h-24 resize-none"
                                            placeholder="Cracked screen, red case, engraved initials..."
                                            value={data.description}
                                            onChange={e => setData('description', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex-1 btn-premium py-4 font-black uppercase tracking-widest text-xs"
                                    >
                                        {processing ? 'Synchronizing...' : editingItem ? 'Update Report' : 'Analyze & Submit'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => closeModal()}
                                        className="px-8 py-4 bg-white/5 rounded-xl text-white font-black uppercase tracking-widest text-[10px] hover:bg-white/10"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}

