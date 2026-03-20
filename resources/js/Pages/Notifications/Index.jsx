import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { Bell, CheckCircle, MessageSquare, Calendar, Info, Trash2, ArrowRight } from 'lucide-react';

export default function Index({ auth, notifications }) {
    const { post } = useForm();

    const markAllAsRead = () => {
        post(route('notifications.read-all'));
    };

    const markAsRead = (id) => {
        post(route('notifications.read', id));
    };

    const getIcon = (type) => {
        switch (type) {
            case 'message': return <MessageSquare className="w-5 h-5 text-cyan-400" />;
            case 'event': return <Calendar className="w-5 h-5 text-emerald-400" />;
            default: return <Bell className="w-5 h-5 text-primary" />;
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                            <Bell className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="font-extrabold text-3xl text-foreground uppercase italic tracking-tighter">Notification <span className="text-primary italic">Nexus</span></h2>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-[0.3em]">Real-time Event Stream</p>
                        </div>
                    </div>
                    {notifications.data.some(n => !n.read_at) && (
                        <button
                            onClick={markAllAsRead}
                            className="text-xs font-black uppercase tracking-widest text-primary hover:text-primary-focus flex items-center gap-2 px-6 py-3 bg-primary/5 rounded-2xl border border-primary/20 hover:bg-primary/10 transition-all"
                        >
                            <CheckCircle className="w-4 h-4" /> Clear All Signals
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Notifications - Eventify" />

            <div className="max-w-4xl mx-auto space-y-6">
                {notifications.data.length > 0 ? (
                    <div className="grid gap-4">
                        {notifications.data.map((notification) => (
                            <div
                                key={notification.id}
                                className={`group relative p-6 rounded-[2rem] border transition-all duration-300 ${notification.read_at
                                    ? 'bg-white/5 border-white/5 opacity-60'
                                    : 'bg-primary/10 border-primary/30 shadow-[0_0_40px_-15px_rgba(var(--primary-rgb),0.2)]'
                                    }`}
                            >
                                <div className="flex items-start gap-6">
                                    <div className={`mt-1 p-4 rounded-2xl ${notification.read_at ? 'bg-muted' : 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'}`}>
                                        {getIcon(notification.data.type || 'info')}
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-black text-foreground uppercase tracking-tight italic text-lg leading-none">
                                                {notification.data.sender_name ? `Message from ${notification.data.sender_name}` : 'System Update'}
                                            </h4>
                                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                                {new Date(notification.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-300 leading-relaxed mb-4">
                                            {notification.data.content || notification.data.message || 'New activity detected in your sector.'}
                                        </p>

                                        <div className="flex items-center gap-4">
                                            {notification.data.type === 'message' && (
                                                <Link
                                                    href={route('messages.index')}
                                                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary hover:translate-x-1 transition-transform"
                                                >
                                                    Open Uplink <ArrowRight className="w-3 h-3" />
                                                </Link>
                                            )}
                                            {!notification.read_at && (
                                                <button
                                                    onClick={() => markAsRead(notification.id)}
                                                    className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                                                >
                                                    Mark as Processed
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-32 bg-card/60 rounded-[4rem] border-2 border-dashed border-border/50">
                        <div className="p-12 bg-primary/5 rounded-full mb-8">
                            <Bell className="w-16 h-16 text-primary opacity-20" />
                        </div>
                        <h3 className="text-2xl font-black text-foreground uppercase italic tracking-tighter">No Active Signals</h3>
                        <p className="text-xs text-slate-500 uppercase font-black tracking-[0.4em] mt-3">The nexus is quiet...</p>
                    </div>
                )}

                {/* Pagination */}
                {notifications.links && notifications.links.length > 3 && (
                    <div className="flex justify-center gap-2 mt-12 pb-12">
                        {notifications.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url}
                                className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${link.active
                                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                                    : 'bg-white/5 text-slate-400 hover:bg-white/10'
                                    } ${!link.url ? 'opacity-30 cursor-not-allowed' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

