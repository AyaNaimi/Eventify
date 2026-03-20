import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { Camera, MapPin, Upload, Tag, Search, Trash2, Cpu, Zap, Scan, CheckCircle2, ChevronLeft } from 'lucide-react';

export default function StaffPortal({ auth, foundItems, unmatchedLost, events }) {
    const [activeTab, setActiveTab] = useState('inventory'); // inventory | register
    const [editingItem, setEditingItem] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all'); // all | unclaimed | matched | returned

    const { data, setData, post, patch, delete: destroy, processing, reset } = useForm({
        title: '',
        category: '',
        location_found: '',
        description: '',
        event_id: '',
        image: null,
        status: 'unclaimed'
    });

    const categories = ['Electronics', 'Wallets/Bags', 'Keys', 'Clothing', 'ID/Documents', 'Others'];

    const filteredItems = foundItems.filter(item => {
        if (statusFilter === 'all') return true;
        return item.status === statusFilter;
    });

    const handleRegister = (e) => {
        e.preventDefault();
        if (editingItem) {
            patch(route('found-items.update', editingItem.id), {
                onSuccess: () => {
                    setEditingItem(null);
                    setActiveTab('inventory');
                    reset();
                }
            });
        } else {
            post(route('lost-and-found.store-found'), {
                onSuccess: () => {
                    reset();
                    setActiveTab('inventory');
                }
            });
        }
    };

    const openEdit = (item) => {
        setEditingItem(item);
        setData({
            title: item.title,
            category: item.category,
            location_found: item.location_found || '',
            description: item.description || '',
            event_id: item.event_id || '',
            status: item.status
        });
        setActiveTab('register');
    };

    const handleDelete = (id) => {
        if (confirm('Permanently remove this discovery from the central vault?')) {
            destroy(route('found-items.destroy', id));
        }
    };

    const markAsReturned = (id) => {
        post(route('lost-and-found.mark-returned'), {
            id: id,
            type: 'found'
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href={route('dashboard')}
                            className="p-2 bg-white/5 rounded-xl border border-white/5 text-slate-400 hover:text-white transition-all"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h2 className="font-black text-2xl text-white uppercase tracking-tighter leading-none">Discovery Nexus</h2>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Staff Security Protocol</p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Staff Lost & Found Control" />

            <div className="pb-20">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
                    <div>
                        <h1 className="text-4xl font-black text-white uppercase tracking-tighter mb-2">Staff Control <span className="text-cyan-500">Nexus</span></h1>
                        <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">Found Object Processing & AI Verification</p>
                    </div>

                    <div className="flex bg-midnight-900 p-1.5 rounded-2xl border border-white/5">
                        <button
                            onClick={() => { setActiveTab('inventory'); setEditingItem(null); reset(); }}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'inventory' ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                        >
                            Central Vault
                        </button>
                        <button
                            onClick={() => setActiveTab('register')}
                            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'register' ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                        >
                            {editingItem ? 'Edit Protocol' : 'Register Discovery'}
                        </button>
                    </div>
                </div>

                {activeTab === 'register' ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-3xl mx-auto"
                    >
                        <div className="glass-panel p-8 md:p-12 relative">
                            {editingItem && (
                                <button
                                    onClick={() => { setEditingItem(null); setActiveTab('inventory'); reset(); }}
                                    className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"
                                >
                                    <Trash2 className="w-5 h-5 rotate-45" />
                                </button>
                            )}

                            <form onSubmit={handleRegister} className="space-y-10">
                                <div className="text-center space-y-4">
                                    <div className="w-20 h-20 bg-cyan-600/20 rounded-3xl mx-auto flex items-center justify-center border border-cyan-500/30">
                                        <Camera className="w-10 h-10 text-cyan-400" />
                                    </div>
                                    <h2 className="text-2xl font-black text-white uppercase italic">
                                        {editingItem ? 'Update Evidence' : 'Instant Capture'}
                                    </h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Discovery Type</label>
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
                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Label Name</label>
                                        <input
                                            className="w-full glass-input"
                                            placeholder="e.g. Black Wallet"
                                            value={data.title}
                                            onChange={e => setData('title', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Found Location</label>
                                        <input
                                            className="w-full glass-input"
                                            placeholder="VIP Area, Hall B, Gate 4..."
                                            value={data.location_found}
                                            onChange={e => setData('location_found', e.target.value)}
                                        />
                                    </div>
                                    {editingItem ? (
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Operational Status</label>
                                            <select
                                                className="w-full glass-input"
                                                value={data.status}
                                                onChange={e => setData('status', e.target.value)}
                                            >
                                                <option value="unclaimed">Unclaimed</option>
                                                <option value="matched">Matched</option>
                                                <option value="returned">Returned</option>
                                            </select>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Visual Evidence</label>
                                            <input
                                                type="file"
                                                className="w-full text-[10px] text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-cyan-600/20 file:text-cyan-400 file:font-black file:uppercase"
                                                onChange={e => setData('image', e.target.files[0])}
                                                required
                                            />
                                        </div>
                                    )}
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Internal Notes</label>
                                        <textarea
                                            className="w-full glass-input h-24 resize-none"
                                            placeholder="Minor scratches on the back, found under chair 14..."
                                            value={data.description}
                                            onChange={e => setData('description', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={processing}
                                    className="w-full btn-premium py-5 text-sm font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3"
                                >
                                    {processing ? (
                                        <>
                                            <Cpu className="w-5 h-5 animate-spin" />
                                            Synchronizing Nexus...
                                        </>
                                    ) : (
                                        <>
                                            <Scan className="w-5 h-5" />
                                            {editingItem ? 'Commit Changes' : 'Register & Auto-Match'}
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                ) : (
                    <div>
                        {/* Status Tabs/Filters */}
                        <div className="flex gap-4 mb-8 overflow-x-auto pb-4">
                            {['all', 'unclaimed', 'matched', 'returned'].map(s => (
                                <button
                                    key={s}
                                    onClick={() => setStatusFilter(s)}
                                    className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-wider border transition-all whitespace-nowrap ${statusFilter === s ? 'bg-cyan-600 border-cyan-500 text-white' : 'bg-white/5 border-white/10 text-slate-500 hover:text-white'}`}
                                >
                                    {s} pulse
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredItems.map((item) => {
                                const matchData = item.similarity_data ? JSON.parse(item.similarity_data) : null;

                                return (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        className="glass-panel overflow-hidden border border-white/5 flex flex-col group relative"
                                    >
                                        {/* Admin Overlay */}
                                        <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => openEdit(item)}
                                                className="p-2 bg-black/40 backdrop-blur-md rounded-lg text-white hover:bg-cyan-600 transition-colors"
                                            >
                                                <Tag className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 bg-black/40 backdrop-blur-md rounded-lg text-white hover:bg-red-600 transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>

                                        <div className="h-48 relative overflow-hidden">
                                            <img src={`/storage/${item.image_path}`} className="w-full h-full object-cover" />
                                            <div className="absolute top-4 left-4 flex gap-2">
                                                <span className={`px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-[9px] font-black uppercase text-white border ${item.status === 'returned' ? 'border-slate-500/50' : 'border-white/10'}`}>
                                                    {item.category}
                                                </span>
                                            </div>

                                            {/* AI HIGHLIGHT RING */}
                                            {matchData && item.status !== 'returned' && (
                                                <div className="absolute inset-0 border-4 border-cyan-500/50 animate-pulse pointer-events-none" />
                                            )}
                                        </div>

                                        <div className="p-6 flex-1 flex flex-col">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="text-white font-bold">{item.title}</h3>
                                                <span className="text-[10px] text-slate-500 font-mono uppercase">{new Date(item.created_at).toLocaleDateString()}</span>
                                            </div>

                                            <div className="space-y-4 mb-6">
                                                <div className="flex items-center gap-2 text-slate-400 text-xs">
                                                    <MapPin className="w-3.5 h-3.5" /> {item.location_found}
                                                </div>
                                                <p className="text-slate-500 text-xs line-clamp-2 italic">"{item.description}"</p>
                                            </div>

                                            <div className="mt-auto space-y-2">
                                                {matchData && item.status !== 'returned' ? (
                                                    <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center gap-2 text-cyan-400 font-black text-[10px] uppercase">
                                                                <Zap className="w-3 h-3" /> AI Match
                                                            </div>
                                                            <span className="text-cyan-400 font-mono text-[10px]">{matchData.score} Confidence</span>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => post(route('lost-and-found.contact', item.id), { preserveScroll: true })}
                                                                disabled={processing}
                                                                className="flex-1 py-2 bg-cyan-600 rounded-xl text-[10px] font-black uppercase text-white hover:bg-cyan-500 transition-colors disabled:opacity-50"
                                                            >
                                                                {processing ? 'Notifying...' : 'Notify Owner'}
                                                            </button>
                                                            <button
                                                                onClick={() => markAsReturned(item.id)}
                                                                className="px-4 py-2 bg-emerald-600/20 border border-emerald-600/30 rounded-xl text-emerald-400 hover:bg-emerald-600 transition-colors"
                                                                title="Mark as Returned"
                                                            >
                                                                <CheckCircle2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : item.status === 'returned' ? (
                                                    <div className="py-3 px-4 rounded-xl bg-white/5 border border-white/5 text-slate-500 text-[10px] font-black uppercase text-center tracking-widest flex items-center justify-center gap-2">
                                                        <CheckCircle2 className="w-4 h-4" /> Finalized Retrieval
                                                    </div>
                                                ) : (
                                                    <div className="py-3 px-4 rounded-xl border border-dashed border-white/10 text-slate-600 text-[10px] font-black uppercase text-center tracking-widest">
                                                        Seeking Match Vectors
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}

                            {filteredItems.length === 0 && (
                                <div className="col-span-full py-40 text-center border-2 border-dashed border-white/5 rounded-3xl">
                                    <p className="text-slate-600 font-mono uppercase tracking-[0.3em]">Vault Sector Empty</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

