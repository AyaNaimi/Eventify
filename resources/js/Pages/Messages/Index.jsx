import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { MessageSquare, Send, User, Calendar, Clock, Inbox, Zap, Search } from 'lucide-react';

export default function Index({ auth, messages }) {
    const [selectedMessage, setSelectedMessage] = useState(null);
    const { data, setData, post, processing, reset } = useForm({
        content: '',
        receiver_id: null,
        event_id: null
    });

    const handleReply = (e) => {
        e.preventDefault();
        post(route('messages.store'), {
            onSuccess: () => {
                reset('content');
                // Optional: find the updated thread
            },
            preserveScroll: true
        });
    };

    const selectThread = (msg) => {
        setSelectedMessage(msg);
        setData({
            content: '',
            receiver_id: msg.sender_id === auth.user.id ? msg.receiver_id : msg.sender_id,
            event_id: msg.event_id
        });

        if (!msg.is_read && msg.receiver_id === auth.user.id) {
            // Mark as read logic
            post(route('messages.read', msg.id), { _method: 'PATCH', preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                        <MessageSquare className="w-5 h-5 text-indigo-400" />
                    </div>
                    <h2 className="font-black text-2xl text-white leading-tight uppercase tracking-tighter italic">Signal Nexus</h2>
                </div>
            }
        >
            <Head title="Signal Nexus - Inbox" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-250px)]">
                {/* Threads Sidebar */}
                <div className="lg:col-span-4 flex flex-col gap-6 overflow-hidden">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Filter transmissions..."
                            className="glass-input w-full pl-12 py-4 text-[10px] font-black uppercase tracking-widest border-white/5"
                        />
                    </div>

                    <div className="flex-grow overflow-y-auto space-y-3 pr-2 scrollbar-premium">
                        {messages.length > 0 ? messages.map(msg => (
                            <button
                                key={msg.id}
                                onClick={() => selectThread(msg)}
                                className={`w-full text-left p-6 rounded-[2rem] border transition-all relative overflow-hidden group ${selectedMessage?.id === msg.id
                                    ? 'bg-indigo-600/10 border-indigo-500/50 shadow-[0_10px_30px_rgba(79,70,229,0.1)]'
                                    : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                            >
                                {!msg.is_read && msg.receiver_id === auth.user.id && (
                                    <div className="absolute top-6 right-6 w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                                )}
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center font-black text-xs text-indigo-400">
                                        {(msg.sender_id === auth.user.id ? msg.receiver.name : msg.sender.name).charAt(0)}
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="text-xs font-black text-white uppercase tracking-tight truncate">
                                                {msg.sender_id === auth.user.id ? msg.receiver.name : msg.sender.name}
                                            </p>
                                        </div>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2 truncate">
                                            {msg.event?.title || 'Direct Signal'}
                                        </p>
                                        <p className="text-xs text-slate-400 line-clamp-1 italic">"{msg.content}"</p>
                                    </div>
                                </div>
                            </button>
                        )) : (
                            <div className="py-20 text-center glass-card opacity-50 border-dashed border-2">
                                <Inbox className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">No transmissions found</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="lg:col-span-8 flex flex-col">
                    {selectedMessage ? (
                        <GlassCard className="flex-grow flex flex-col p-0 overflow-hidden border-white/5 rounded-[3rem]">
                            {/* Chat Header */}
                            <div className="p-8 border-b border-white/5 bg-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center font-black text-indigo-400">
                                        {(selectedMessage.sender_id === auth.user.id ? selectedMessage.receiver.name : selectedMessage.sender.name).charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-white uppercase tracking-tighter italic">
                                            {selectedMessage.sender_id === auth.user.id ? selectedMessage.receiver.name : selectedMessage.sender.name}
                                        </h3>
                                        <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest flex items-center gap-2">
                                            <Zap className="w-3 h-3" /> Secure In-Nexus Encryption
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Context Identity</p>
                                    <p className="text-xs font-bold text-white uppercase tracking-tight">{selectedMessage.event?.title || 'General Communications'}</p>
                                </div>
                            </div>

                            {/* Chat Messages */}
                            <div className="flex-grow overflow-y-auto p-10 space-y-8 scrollbar-premium">
                                <div className="flex flex-col items-center mb-10">
                                    <div className="px-4 py-1.5 bg-white/5 rounded-full border border-white/10 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                        Signal Session Initialized: {new Date(selectedMessage.created_at).toLocaleDateString()}
                                    </div>
                                </div>

                                {/* For now, simple display of the message. In a real app we'd fetch the whole thread */}
                                <div className="flex flex-col gap-2 max-w-[80%]">
                                    <div className="flex items-center gap-2 mb-1 px-2">
                                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{selectedMessage.sender.name}</span>
                                        <span className="text-[8px] text-slate-600 font-mono">{new Date(selectedMessage.created_at).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="p-6 rounded-[2rem] rounded-tl-none bg-white/5 border border-white/10 text-sm text-slate-300 leading-relaxed italic shadow-xl">
                                        "{selectedMessage.content}"
                                    </div>
                                </div>
                            </div>

                            {/* Chat Input */}
                            <div className="p-8 border-t border-white/5 bg-slate-900/50">
                                <form onSubmit={handleReply} className="relative group">
                                    <textarea
                                        value={data.content}
                                        onChange={e => setData('content', e.target.value)}
                                        placeholder="Enter reply payload..."
                                        className="glass-input w-full min-h-[100px] py-6 px-8 text-sm placeholder-slate-700 resize-none rounded-[2rem]"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="absolute bottom-4 right-4 p-4 bg-indigo-600 text-white rounded-2xl shadow-lg hover:shadow-indigo-600/50 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </form>
                            </div>
                        </GlassCard>
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center glass-card border-dashed border-2 opacity-50 rounded-[3rem]">
                            <div className="p-10 bg-indigo-500/10 rounded-full mb-6 border border-indigo-500/20">
                                <Zap className="w-16 h-16 text-indigo-400 animate-pulse" />
                            </div>
                            <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">Awaiting Uplink</h3>
                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-2">Select a transmission from the sidebar to engage the nexus</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
