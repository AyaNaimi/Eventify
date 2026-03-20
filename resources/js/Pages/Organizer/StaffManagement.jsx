import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { UserPlus, Users, Trash2, Mail, Shield, ShieldCheck, Zap, Search, LayoutGrid, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StaffManagement({ auth, myEvents, assignedStaff }) {
    const [showAddModal, setShowAddModal] = useState(false);

    const assignForm = useForm({
        email: '',
        event_id: myEvents.length > 0 ? myEvents[0].id : '',
        role: 'scanner',
        can_scan: true,
        can_manage_lost_found: false,
    });

    const handleAssign = (e) => {
        e.preventDefault();
        assignForm.post(route('organizer.staff.assign'), {
            onSuccess: () => {
                setShowAddModal(false);
                assignForm.reset('email');
            }
        });
    };

    const handleRemove = (userId, eventId) => {
        if (confirm('Decommission this staff unit from the event frequency?')) {
            useForm().post(route('organizer.staff.remove'), {
                user_id: userId,
                event_id: eventId,
            });
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex flex-col md:flex-row justify-between items-center w-full gap-4">
                    <div>
                        <p className="text-primary font-bold uppercase tracking-[0.2em] text-[10px] mb-1">Human Resources</p>
                        <h2 className="font-black text-2xl text-white uppercase tracking-tighter">Personnel Management</h2>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="btn-premium px-6 py-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest"
                    >
                        <UserPlus className="w-4 h-4" /> Deploy New Unit
                    </button>
                </div>
            }
        >
            <Head title="Staff Management" />

            <div className="space-y-8">
                {/* Staff List */}
                <div className="premium-card overflow-hidden">
                    <div className="p-6 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                        <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                            <Users className="w-4 h-4 text-primary" />
                            Active Duty Roster
                        </h3>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-white/5 bg-white/[0.01]">
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Personnel</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Event Assignments</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Protocol</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {assignedStaff.map(staff => (
                                    <tr key={staff.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-6 py-4 text-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-white/10 text-white font-bold">
                                                    {staff.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold">{staff.name}</p>
                                                    <p className="text-[10px] text-slate-500 font-mono">{staff.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {staff.assigned_events.map(event => (
                                                    <div key={event.id} className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-lg">
                                                        <span className="text-[10px] font-bold text-cyan-400 uppercase">{event.title}</span>
                                                        <button
                                                            onClick={() => handleRemove(staff.id, event.id)}
                                                            className="text-cyan-400 hover:text-red-400 transition-colors"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-black uppercase tracking-widest">
                                                <ShieldCheck className="w-3 h-3" /> Encrypted Access
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">
                                                Edit Permissions
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {assignedStaff.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center">
                                            <p className="text-slate-600 italic text-sm">No personnel units deployed to your events yet.</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Add Staff Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAddModal(false)}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-xl bg-slate-900 border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden"
                        >
                            <div className="p-8 md:p-12">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                                        <UserPlus className="w-8 h-8 text-primary" />
                                    </div>
                                    <button onClick={() => setShowAddModal(false)} className="p-2 text-slate-500 hover:text-white transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <div className="mb-8">
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Deploy Staff Unit</h3>
                                    <p className="text-slate-500 text-sm mt-1">Assign an existing user to your event operational frequency.</p>
                                </div>

                                <form onSubmit={handleAssign} className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Personnel Email</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                            <input
                                                type="email"
                                                className="w-full glass-input pl-12"
                                                placeholder="unit-id@eventify.com"
                                                value={assignForm.data.email}
                                                onChange={e => assignForm.setData('email', e.target.value)}
                                                required
                                            />
                                        </div>
                                        {assignForm.errors.email && <p className="text-red-500 text-[10px] font-bold uppercase mt-1">{assignForm.errors.email}</p>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Assignment Venue</label>
                                            <select
                                                className="w-full glass-input"
                                                value={assignForm.data.event_id}
                                                onChange={e => assignForm.setData('event_id', e.target.value)}
                                                required
                                            >
                                                {myEvents.map(event => (
                                                    <option key={event.id} value={event.id}>{event.title}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest px-1">Protocol Role</label>
                                            <select
                                                className="w-full glass-input"
                                                value={assignForm.data.role}
                                                onChange={e => assignForm.setData('role', e.target.value)}
                                            >
                                                <option value="scanner">Scanner Unit</option>
                                                <option value="coordinator">Coordinator</option>
                                                <option value="manager">Event Manager</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                                                    <Zap className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-white uppercase">Scan Permission</p>
                                                    <p className="text-[10px] text-slate-500">Enable ticket validation module</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => assignForm.setData('can_scan', !assignForm.data.can_scan)}
                                                className={`w-12 h-6 rounded-full transition-all relative ${assignForm.data.can_scan ? 'bg-cyan-600' : 'bg-slate-700'}`}
                                            >
                                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${assignForm.data.can_scan ? 'right-1' : 'left-1'}`} />
                                            </button>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                                                    <Search className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-white uppercase">Lost & Found Control</p>
                                                    <p className="text-[10px] text-slate-500">Manage reporting and retrieval</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => assignForm.setData('can_manage_lost_found', !assignForm.data.can_manage_lost_found)}
                                                className={`w-12 h-6 rounded-full transition-all relative ${assignForm.data.can_manage_lost_found ? 'bg-emerald-600' : 'bg-slate-700'}`}
                                            >
                                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${assignForm.data.can_manage_lost_found ? 'right-1' : 'left-1'}`} />
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={assignForm.processing}
                                        className="w-full btn-premium py-5 flex items-center justify-center gap-3 text-sm font-black uppercase tracking-[0.2em]"
                                    >
                                        {assignForm.processing ? 'Deploying...' : 'Initiate Assignment'}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </AuthenticatedLayout>
    );
}

