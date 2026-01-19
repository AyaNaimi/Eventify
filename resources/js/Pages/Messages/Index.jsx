import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { MessageSquare, Send, User, Calendar, Clock, Inbox, Zap, Search, ArrowLeft } from 'lucide-react';

export default function Index({ auth, messages }) {
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [showList, setShowList] = useState(true); // State for Mobile View Switching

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

        setShowList(false); // Switch to chat view on mobile

        if (!msg.is_read && msg.receiver_id === auth.user.id) {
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

                {/* Threads Sidebar - Hidden on mobile if chatting */}
                <div className={`lg:col-span-4 flex flex-col gap-6 overflow-hidden ${!showList ? 'hidden lg:flex' : 'flex'}`}>
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Filter transmissions..."
                            className="glass-input w-full pl-12 py-4 text-[10px] font-black uppercase tracking-widest border-white/5"
                        />
                    </div>

                    <div className="flex-grow overflow-y-auto space-y-3 pr-2 scrollbar-premium pb-20 lg:pb-0">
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
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center font-black text-xs text-indigo-400 flex-shrink-0">
                                        {(msg.sender_id === auth.user.id ? msg.receiver.name : msg.sender.name).charAt(0)}
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="text-xs font-black text-white uppercase tracking-tight truncate pr-2">
                                                {msg.sender_id === auth.user.id ? msg.receiver.name : msg.sender.name}
                                            </p>
                                        </div>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2 truncate">
                                            {msg.event?.title || 'Direct Signal'}
                                        </p>
                                        <p className="text-xs text-slate-400 line-clamp-1 italic">"{msg.content}"</p>
                                        <p className="text-[9px] text-slate-600 text-right mt-2 font-mono">
                                            {new Date(msg.created_at).toLocaleDateString()}
                                        </p>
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

                {/* Chat Area - Hidden on mobile if list is shown */}
                <div className={`lg:col-span-8 flex flex-col ${showList ? 'hidden lg:flex' : 'flex'}`}>
                    {selectedMessage ? (
                        <GlassCard className="flex-grow flex flex-col p-0 overflow-hidden border-white/5 rounded-[3rem] h-full">
                            {/* Chat Header */}
                            <div className="p-6 md:p-8 border-b border-white/5 bg-white/5 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md">
                                <div className="flex items-center gap-4">
                                    {/* Mobile Back Button */}
                                    <button onClick={() => setShowList(true)} className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white">
                                        <ArrowLeft className="w-6 h-6" />
                                    </button>

                                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center font-black text-indigo-400 flex-shrink-0">
                                        {(selectedMessage.sender_id === auth.user.id ? selectedMessage.receiver.name : selectedMessage.sender.name).charAt(0)}
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-sm md:text-lg font-black text-white uppercase tracking-tighter italic truncate">
                                            {selectedMessage.sender_id === auth.user.id ? selectedMessage.receiver.name : selectedMessage.sender.name}
                                        </h3>
                                        <p className="text-[8px] md:text-[9px] text-indigo-400 font-black uppercase tracking-widest flex items-center gap-2">
                                            <Zap className="w-3 h-3" /> Encrypted
                                        </p>
                                    </div>
                                </div>
                                <div className="hidden md:block text-right">
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Context Identity</p>
                                    <p className="text-xs font-bold text-white uppercase tracking-tight">{selectedMessage.event?.title || 'General'}</p>
                                </div>
                            </div>

                            {/* Chat Messages */}
                            <div className="flex-grow overflow-y-auto p-4 md:p-10 space-y-8 scrollbar-premium bg-slate-900/40">
                                <div className="flex flex-col items-center mb-10">
                                    <div className="px-4 py-1.5 bg-white/5 rounded-full border border-white/10 text-[9px] font-black text-slate-500 uppercase tracking-widest text-center">
                                        Signal Session Initialized: {new Date(selectedMessage.created_at).toLocaleDateString()}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 max-w-[90%] md:max-w-[80%]">
                                    <div className="flex items-center gap-2 mb-1 px-2">
                                        <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{selectedMessage.sender.name}</span>
                                        <span className="text-[8px] text-slate-600 font-mono">{new Date(selectedMessage.created_at).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="p-6 rounded-[2rem] rounded-tl-none bg-white/5 border border-white/10 text-sm text-slate-300 leading-relaxed italic shadow-xl break-words">
                                        "{selectedMessage.content}"
                                    </div>
                                </div>
                            </div>

                            {/* Chat Input */}
                            <div className="p-4 md:p-8 border-t border-white/5 bg-slate-900/50">
                                <form onSubmit={handleReply} className="relative group">
                                    <textarea
                                        value={data.content}
                                        onChange={e => setData('content', e.target.value)}
                                        placeholder="Enter reply payload..."
                                        className="glass-input w-full min-h-[80px] md:min-h-[100px] py-4 md:py-6 px-6 md:px-8 text-sm placeholder-slate-700 resize-none rounded-[2rem]"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="absolute bottom-3 right-3 md:bottom-4 md:right-4 p-3 md:p-4 bg-indigo-600 text-white rounded-2xl shadow-lg hover:shadow-indigo-600/50 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                    >
                                        <Send className="w-4 h-4 md:w-5 md:h-5" />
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
                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-2 hidden md:block">Select a transmission from the sidebar to engage the nexus</p>
                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-2 md:hidden">Select a transmission from the list</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
