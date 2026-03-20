import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import { Plus, Users, Calendar, DollarSign, Activity, Search, QrCode, CheckCircle, XCircle, ArrowRight, Zap, MessageSquare, Sparkles, Globe } from 'lucide-react';
import SalesHeatmap from '@/Components/SalesHeatmap';

export default function Organizer({ auth, myEvents, stats, recentCheckIns, chartData }) {
    // ... existings vars
    const [checkInToken, setCheckInToken] = React.useState('');
    const [verifying, setVerifying] = React.useState(false);
    const [scanResult, setScanResult] = React.useState(null);
    const [showVerifyModal, setShowVerifyModal] = React.useState(false);
    const [showBrandingModal, setShowBrandingModal] = React.useState(false);

    const brandingForm = useForm({
        bio: auth.user.bio || '',
        brand_color: auth.user.brand_color || '#D4AF37',
        website_url: auth.user.website_url || '',
        avatar: null,
        cover_photo: null,
    });

    const handleBrandingUpdate = (e) => {
        e.preventDefault();
        brandingForm.post(route('organizer.branding.update'), {
            onSuccess: () => setShowBrandingModal(false),
            preserveScroll: true,
            forceFormData: true,
        });
    };

    const handleCheckIn = async (e) => {
        e.preventDefault();
        setVerifying(true);

        try {
            const response = await window.axios.post(route('tickets.verify'), {
                qr_token: checkInToken
            });

            setScanResult({
                type: 'success',
                message: 'Access Granted',
                detail: `${response.data.user} - ${response.data.event}`
            });
            setCheckInToken('');
        } catch (error) {
            setScanResult({
                type: 'error',
                message: error.response?.data?.message || 'Invalid Token',
                detail: 'This ticket could not be verified'
            });
        } finally {
            setVerifying(false);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <h2 className="font-bold text-2xl text-foreground tracking-tight">Espace Organisateur</h2>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Link
                            href={route('messages.index')}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-white/5 text-sm font-medium text-slate-400 hover:text-white hover:border-white/10 transition-all relative"
                        >
                            <MessageSquare className="w-4 h-4" /> Messages
                            {usePage().props.auth.unread_messages_count > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4 bg-violet-500 text-[8px] text-white items-center justify-center font-bold">
                                        {usePage().props.auth.unread_messages_count}
                                    </span>
                                </span>
                            )}
                        </Link>
                        <button
                            onClick={() => setShowVerifyModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600/10 border border-violet-600/20 text-sm font-semibold text-violet-400 hover:bg-violet-600/20 transition-all"
                        >
                            <QrCode className="w-4 h-4" /> Scanner Billet
                        </button>
                        <Link
                            href={route('organizer.staff.index')}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-white/5 text-sm font-medium text-slate-400 hover:text-white transition-all"
                        >
                            <Users className="w-4 h-4" /> Équipe
                        </Link>
                        <button
                            onClick={() => setShowBrandingModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600/10 border border-amber-600/20 text-sm font-semibold text-amber-400 hover:bg-amber-600/20 transition-all"
                        >
                            <Sparkles className="w-4 h-4" /> Paramètres Marque
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Tableau de Bord Organisateur" />

            {/* Check-in Modal Overlay */}
            {showVerifyModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <GlassCard className="max-w-md w-full p-8 relative">
                        <button onClick={() => { setShowVerifyModal(false); setScanResult(null); }} className="absolute top-4 right-4 text-slate-500 hover:text-foreground">
                            <XCircle className="w-6 h-6" />
                        </button>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-violet-600/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-violet-600/20">
                                <QrCode className="w-8 h-8 text-violet-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white tracking-tight">Vérification de Billet</h3>
                            <p className="text-slate-400 text-sm mt-1">Scannez ou entrez le code manuellement</p>
                        </div>

                        {!scanResult ? (
                            <form onSubmit={handleCheckIn} className="space-y-4">
                                <input
                                    type="text"
                                    className="w-full bg-slate-950 border-white/10 rounded-xl text-center py-4 text-lg font-mono tracking-widest text-white focus:border-violet-500/50 focus:ring-0"
                                    placeholder="ENTREZ LE CODE"
                                    value={checkInToken}
                                    onChange={e => setCheckInToken(e.target.value)}
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    disabled={verifying || !checkInToken}
                                    className="w-full bg-violet-600 hover:bg-violet-500 text-white rounded-xl py-4 flex items-center justify-center gap-3 text-base font-bold transition-all disabled:opacity-50"
                                >
                                    {verifying ? 'Vérification...' : 'Valider Entrée'} <ArrowRight className="w-5 h-5" />
                                </button>
                            </form>
                        ) : (
                            <div className={`p-6 rounded-2xl text-center space-y-4 animate-in zoom-in duration-300 ${scanResult.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                                {scanResult.type === 'success' ? (
                                    <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
                                ) : (
                                    <XCircle className="w-12 h-12 text-red-400 mx-auto" />
                                )}
                                <div>
                                    <h4 className={`text-xl font-bold ${scanResult.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>{scanResult.message === 'Access Granted' ? 'Accès Autorisé' : scanResult.message}</h4>
                                    {scanResult.detail && <p className="text-slate-300 mt-1">{scanResult.detail === 'This ticket could not be verified' ? 'Ce billet est invalide.' : scanResult.detail}</p>}
                                </div>
                                <button
                                    onClick={() => setScanResult(null)}
                                    className="w-full mt-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/10"
                                >
                                    Vérifier un autre billet
                                </button>
                            </div>
                        )}
                    </GlassCard>
                </div>
            )}

            {/* Branding Modal */}
            {showBrandingModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
                    <GlassCard className="max-w-md w-full p-8 relative">
                        <button onClick={() => setShowBrandingModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-foreground">
                            <XCircle className="w-6 h-6" />
                        </button>

                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-amber-600/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-600/20">
                                <Sparkles className="w-8 h-8 text-amber-500" />
                            </div>
                            <h3 className="text-2xl font-bold text-white tracking-tight">Paramètres de Profil</h3>
                            <p className="text-slate-400 text-sm mt-1">Personnalisez votre identité d'organisateur</p>
                        </div>

                        <form onSubmit={handleBrandingUpdate} className="space-y-6">
                            <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Couleur de marque</label>
                                <div className="flex gap-4 items-center">
                                    <input
                                        type="color"
                                        value={brandingForm.data.brand_color}
                                        onChange={e => brandingForm.setData('brand_color', e.target.value)}
                                        className="w-12 h-12 rounded-lg bg-slate-900 border-white/10 cursor-pointer p-1"
                                    />
                                    <input
                                        type="text"
                                        value={brandingForm.data.brand_color}
                                        onChange={e => brandingForm.setData('brand_color', e.target.value)}
                                        className="flex-1 bg-slate-900 border-white/10 rounded-xl py-2 px-4 text-xs font-mono text-white"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Avatar / Logo</label>
                                    <div className="relative group/avatar">
                                        <input
                                            type="file"
                                            onChange={e => brandingForm.setData('avatar', e.target.files[0])}
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            accept="image/*"
                                        />
                                        <div className="w-full h-24 bg-slate-900 rounded-2xl flex flex-col items-center justify-center border border-dashed border-white/10 group-hover/avatar:border-amber-500/50 transition-colors">
                                            <Users className="w-6 h-6 text-slate-600 mb-1" />
                                            <span className="text-[8px] text-slate-500 uppercase">Téléverser</span>
                                        </div>
                                        {brandingForm.data.avatar && <div className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Couverture</label>
                                    <div className="relative group/cover">
                                        <input
                                            type="file"
                                            onChange={e => brandingForm.setData('cover_photo', e.target.files[0])}
                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            accept="image/*"
                                        />
                                        <div className="w-full h-24 bg-slate-900 rounded-2xl flex flex-col items-center justify-center border border-dashed border-white/10 group-hover/cover:border-amber-500/50 transition-colors">
                                            <Globe className="w-6 h-6 text-slate-600 mb-1" />
                                            <span className="text-[8px] text-slate-500 uppercase">Téléverser</span>
                                        </div>
                                        {brandingForm.data.cover_photo && <div className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Site Web</label>
                                <input
                                    type="text"
                                    value={brandingForm.data.website_url}
                                    onChange={e => brandingForm.setData('website_url', e.target.value)}
                                    className="w-full bg-slate-900 border-white/10 rounded-xl text-xs py-3 text-white"
                                    placeholder="https://votre-site.com"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Biographie</label>
                                <textarea
                                    value={brandingForm.data.bio}
                                    onChange={e => brandingForm.setData('bio', e.target.value)}
                                    className="w-full bg-slate-900 border-white/10 rounded-xl min-h-[80px] text-xs py-3 text-white"
                                    placeholder="Décrivez votre vision..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={brandingForm.processing}
                                className="w-full bg-amber-600 hover:bg-amber-500 text-white rounded-xl py-4 flex items-center justify-center gap-3 text-sm font-bold transition-all disabled:opacity-50"
                            >
                                {brandingForm.processing ? 'Synchronisation...' : 'Enregistrer les modifications'} <Zap className="w-4 h-4" />
                            </button>
                        </form>
                    </GlassCard>
                </div>
            )}

            <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <StatCard title="Événements" value={stats.total_events} icon={<Calendar className="text-violet-400" />} />
                    <StatCard title="Participants" value={stats.total_participants} icon={<Users className="text-purple-400" />} />
                    <StatCard title="Revenus" value={`${stats.total_revenue}€`} icon={<DollarSign className="text-emerald-400" />} />
                    <StatCard title="Taux d'entrée" value={`${stats.attendance_rate}%`} icon={<Activity className="text-amber-400" />} />
                </div>

                {/* Sales Heatmap Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-3 bg-slate-900 border border-white/5 rounded-2xl p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <Activity className="w-5 h-5 text-violet-400" />
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Évolution des revenus</h3>
                        </div>
                        <SalesHeatmap data={chartData} />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* ... */}
                    {/* Event Management - Main Column */}
                    <div className="lg:col-span-3 space-y-8">
                        <div className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden shadow-sm">
                            <div className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                                <h3 className="text-lg font-bold text-white tracking-tight">Gestion des Événements</h3>
                                <div className="relative w-full md:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                                    <input type="text" placeholder="Rechercher..." className="w-full bg-slate-950 border-white/10 rounded-xl pl-9 h-10 text-xs text-white focus:border-violet-500/50 focus:ring-0" />
                                </div>
                            </div>

                            {/* Desktop Table */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-white/5 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Événement</th>
                                            <th className="px-6 py-4">Statut</th>
                                            <th className="px-6 py-4">Remplissage</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5 text-sm">
                                        {myEvents.length > 0 ? myEvents.map(event => (
                                            <tr key={event.id} className="hover:bg-white/5 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="text-white font-bold">{event.title}</div>
                                                    <div className="text-[10px] text-slate-500 uppercase font-medium">{event.category?.name}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${event.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                        event.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                                                        }`}>
                                                        {event.status === 'approved' ? 'Approuvé' : event.status === 'pending' ? 'En attente' : 'Refusé'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex-grow w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-violet-500"
                                                                style={{ width: `${(event.current_participants / event.max_participants) * 100}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-[10px] text-slate-400 font-mono font-bold">
                                                            {event.current_participants}/{event.max_participants}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Link
                                                            href={route('events.edit', event.slug)}
                                                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white text-xs font-bold transition-all"
                                                        >
                                                            Éditer
                                                        </Link>
                                                        <button
                                                            onClick={() => {
                                                                if (confirm('Action irréversible : Supprimer cet événement ?')) {
                                                                    router.post(route('events.destroy', event.slug), {
                                                                        _method: 'DELETE',
                                                                        preserveScroll: true
                                                                    });
                                                                }
                                                            }}
                                                            className="px-3 py-1.5 hover:bg-red-500/10 rounded-lg text-red-400/70 hover:text-red-400 text-xs font-bold transition-all"
                                                        >
                                                            Supprimer
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-20 text-center text-slate-500">
                                                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-10" />
                                                    <p className="uppercase tracking-widest font-bold text-[10px]">Aucun événement actif pour le moment</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Cards (Visible only on small screens) */}
                            <div className="md:hidden space-y-4 p-4">
                                {myEvents.length > 0 ? myEvents.map(event => (
                                    <div key={event.id} className="bg-white/5 rounded-xl p-4 border border-white/5 space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="text-foreground font-bold">{event.title}</h4>
                                                <p className="text-[10px] text-slate-500 uppercase">{event.category?.name}</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${event.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                                {event.status}
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between text-[10px] text-slate-400 uppercase font-black">
                                                <span>Capacity</span>
                                                <span>{event.current_participants} / {event.max_participants}</span>
                                            </div>
                                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <div className="h-full bg-violet-500" style={{ width: `${(event.current_participants / event.max_participants) * 100}%` }} />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 pt-2">
                                            <Link href={route('events.edit', event.slug)} className="btn-glass text-center py-2 text-xs">Edit</Link>
                                            <button
                                                onClick={() => {
                                                    if (confirm('Irreversible Action: Delete this event?')) {
                                                        router.post(route('events.destroy', event.slug), {
                                                            _method: 'DELETE',
                                                            preserveScroll: true
                                                        });
                                                    }
                                                }}
                                                className="bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl py-2 text-xs font-bold transition-colors"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center text-slate-500 py-10">No events found.</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Activity Feed - Sidebar Column */}
                    <div className="space-y-6">
                        <div className="bg-slate-900 border border-white/5 rounded-2xl p-6">
                            <div className="flex items-center gap-2 mb-6">
                                <Activity className="w-5 h-5 text-violet-400" />
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Activité en direct</h3>
                            </div>

                            <div className="space-y-6">
                                {recentCheckIns.length > 0 ? recentCheckIns.map(reg => (
                                    <div key={reg.id} className="flex gap-4 items-start">
                                        <div className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                        <div>
                                            <p className="text-xs text-white font-bold">{reg.user.name}</p>
                                            <p className="text-[10px] text-slate-500 uppercase font-medium mt-0.5">{reg.event.title}</p>
                                            <p className="text-[9px] text-slate-600 mt-1 font-mono font-bold">{new Date(reg.attended_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="py-10 text-center border border-dashed border-white/5 rounded-2xl">
                                        <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest">En attente d'activité...</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="bg-violet-600/5 border border-violet-600/10 rounded-2xl p-6">
                            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-2">Conseil</h4>
                            <p className="text-slate-400 text-[11px] leading-relaxed">
                                Les événements avec des descriptions claires et des images HD ont un taux de conversion <span className="text-violet-400 font-bold">40% plus élevé</span>.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

const StatCard = ({ title, value, icon }) => (
    <div className="bg-slate-900 border border-white/5 rounded-2xl p-6 flex items-center gap-4 hover:border-white/10 transition-all shadow-sm">
        <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-white">
            {icon}
        </div>
        <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</p>
            <h4 className="text-2xl font-bold text-white tracking-tight mt-1">{value}</h4>
        </div>
    </div>
);
