import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import GlassCard from '@/Components/GlassCard';
import { Image as ImageIcon, Sparkles, Save, ArrowLeft, Calendar, MapPin, Users, Zap, ShieldCheck, AlertCircle, Send, ArrowRight } from 'lucide-react';

import LocationPicker from '@/Components/LocationPicker';
import TextInput from '@/Components/TextInput';
import Select from '@/Components/Select';
import TextArea from '@/Components/TextArea';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function Edit({ auth, event, categories }) {
    const [step, setStep] = useState(1);
    const [previewUrl, setPreviewUrl] = useState(event.image_path ? `/storage/${event.image_path}` : null);

    const { data, setData, post, processing, errors, clearErrors } = useForm({
        _method: 'POST', // Spoofing for file upload via POST to the actual update route
        title: event.title,
        description: event.description,
        date: event.date,
        start_time: event.start_time,
        end_time: event.end_time,
        location: event.location,
        latitude: event.latitude || '',
        longitude: event.longitude || '',
        max_participants: event.max_participants || '',
        category_id: event.category_id,
        image: null,
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setData('image', file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreviewUrl(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleLocationSelect = (locationData) => {
        setData(prev => ({
            ...prev,
            latitude: locationData.lat,
            longitude: locationData.lng,
            location: locationData.address
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('events.update', event.slug), {
            onSuccess: () => console.log('Nexus Modified'),
            onError: (err) => {
                console.error('Temporal Distortion Detected:', err);
                const firstErrorField = Object.keys(err)[0];
                if (['title', 'image'].includes(firstErrorField)) setStep(1);
                else if (['date', 'start_time', 'end_time', 'location', 'latitude'].includes(firstErrorField)) setStep(2);
                else setStep(3);
            }
        });
    };

    const nextStep = () => {
        clearErrors();
        setStep(s => s + 1);
    };
    const prevStep = () => setStep(s => s - 1);

    const hasErrorsInStep = (fields) => fields.some(f => errors[f]);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex justify-between items-center w-full">
                    <div className="flex items-center gap-4">
                        <Link href={route('dashboard')} className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-slate-400 transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <h2 className="font-black text-2xl text-white leading-tight uppercase tracking-tighter italic">Modify Experience Node</h2>
                    </div>
                    <div className="flex gap-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className={`w-8 h-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]' : 'bg-white/10'}`} />
                        ))}
                    </div>
                </div>
            }
        >
            <Head title={`Modify ${event.title}`} />

            <div className="max-w-5xl mx-auto py-10">
                {Object.keys(errors).length > 0 && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 animate-pulse">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <p className="text-[10px] text-red-400 font-black uppercase tracking-widest">Temporal Distortion: {Object.keys(errors).length} anomalies pending correction.</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">

                    {/* Form Side */}
                    <div className="lg:col-span-3 space-y-8 animate-in slide-in-from-left duration-700">
                        <GlassCard className={`p-10 border-white/5 relative overflow-hidden transition-all duration-500 ${hasErrorsInStep(['title', 'description', 'date', 'start_time', 'end_time', 'location', 'max_participants', 'category_id', 'image']) ? 'border-red-500/30' : ''}`}>
                            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 blur-[40px] rounded-full" />

                            {step === 1 && (
                                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-12 h-12 bg-violet-500/10 rounded-2xl flex items-center justify-center border border-violet-500/20">
                                            <Zap className="text-violet-400 w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Stage 01: Refine Concept</h3>
                                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Adjust your core vision</p>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <InputLabel htmlFor="title" value="Exp Title" />
                                            <TextInput
                                                id="title"
                                                type="text"
                                                className="w-full"
                                                placeholder="e.g. CYBER-TECH SUMMIT 2026"
                                                value={data.title}
                                                onChange={e => setData('title', e.target.value)}
                                            />
                                            <InputError message={errors.title} />
                                        </div>

                                        <div className="space-y-2">
                                            <InputLabel value="Modify Visual Uplink" />
                                            <div className={`relative group overflow-hidden rounded-2xl border-2 border-dashed border-white/5 hover:border-violet-500/30 transition-all aspect-video flex items-center justify-center bg-white/5 cursor-pointer ${errors.image ? 'border-red-500/50' : ''}`}>
                                                {previewUrl ? (
                                                    <img src={previewUrl} className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
                                                ) : (
                                                    <div className="text-center">
                                                        <ImageIcon className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                                                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Upload New Visual</p>
                                                    </div>
                                                )}
                                                <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                            </div>
                                            <InputError message={errors.image} />
                                            <p className="text-[9px] text-slate-600 mt-2 uppercase tracking-widest ml-1">Leave empty to keep current uplink.</p>
                                        </div>

                                        <button type="button" onClick={nextStep} className="btn-premium w-full py-5 flex items-center justify-center gap-3 uppercase font-black text-xs tracking-[0.2em] shadow-violet-500/20">
                                            Next Sequence <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="flex items-center gap-4 mb-8">
                                        <button onClick={prevStep} className="p-2 hover:bg-white/5 rounded-full text-slate-500">
                                            <ArrowLeft className="w-5 h-5" />
                                        </button>
                                        <div>
                                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Stage 02: Spacetime Sync</h3>
                                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Recalibrate spacetime coordinates</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="col-span-2">
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Temporal Slot</label>
                                            <input type="date" className={`glass-input w-full h-14 ${errors.date ? 'border-red-500/50' : ''}`} value={data.date} onChange={e => setData('date', e.target.value)} />
                                            {errors.date && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.date}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Start Pulse</label>
                                            <input type="time" className={`glass-input w-full h-14 ${errors.start_time ? 'border-red-500/50' : ''}`} value={data.start_time} onChange={e => setData('start_time', e.target.value)} />
                                            {errors.start_time && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.start_time}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">End Pulse</label>
                                            <input type="time" className={`glass-input w-full h-14 ${errors.end_time ? 'border-red-500/50' : ''}`} value={data.end_time} onChange={e => setData('end_time', e.target.value)} />
                                            {errors.end_time && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.end_time}</p>}
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Geo-Location & Map Pin</label>

                                            <LocationPicker
                                                latitude={data.latitude}
                                                longitude={data.longitude}
                                                address={data.location}
                                                onLocationSelect={handleLocationSelect}
                                                onAddressChange={(val) => setData('location', val)}
                                                error={errors.location || errors.latitude}
                                            />
                                            {errors.location && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.location}</p>}
                                        </div>
                                        <button type="button" onClick={nextStep} className="col-span-2 btn-premium py-5 flex items-center justify-center gap-3 uppercase font-black text-xs tracking-[0.2em] shadow-violet-500/20">
                                            Final Sync <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="flex items-center gap-4 mb-8">
                                        <button onClick={prevStep} className="p-2 hover:bg-white/5 rounded-full text-slate-500">
                                            <ArrowLeft className="w-5 h-5" />
                                        </button>
                                        <div>
                                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Stage 03: Nexus Calibration</h3>
                                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Final parameter optimization</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="col-span-2 md:col-span-1">
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Nexus Category</label>
                                            <select className={`glass-input w-full h-14 appearance-none ${errors.category_id ? 'border-red-500/50' : ''}`} value={data.category_id} onChange={e => setData('category_id', e.target.value)}>
                                                <option value="">Select Protocol</option>
                                                {categories.map(cat => <option key={cat.id} value={cat.id} className="bg-slate-900">{cat.name}</option>)}
                                            </select>
                                            {errors.category_id && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.category_id}</p>}
                                        </div>
                                        <div className="col-span-2 md:col-span-1">
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Mass Capacity</label>
                                            <input type="number" className={`glass-input w-full h-14 ${errors.max_participants ? 'border-red-500/50' : ''}`} placeholder="100" value={data.max_participants} onChange={e => setData('max_participants', e.target.value)} />
                                            {errors.max_participants && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.max_participants}</p>}
                                        </div>
                                        <div className="col-span-2 relative">
                                            <label className="block text-slate-500 text-[10px] font-black uppercase tracking-widest mb-3">Conceptual Brief</label>
                                            <textarea className={`glass-input w-full h-40 py-4 ${errors.description ? 'border-red-500/50' : ''}`} placeholder="Drafting the experience..." value={data.description} onChange={e => setData('description', e.target.value)} />
                                            {errors.description && <p className="text-red-500 text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {errors.description}</p>}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (!data.description) return alert("Write a draft pulse first!");
                                                    setData('description', '✨ AI PROTOCOL INITIALIZED: Re-Optimizing...');
                                                    setTimeout(() => {
                                                        setData('description', `UPDATED EXPERIENCE: ${data.title || 'PROTOCOL'}\n\nOur journey continues with enhanced parameters for excellence. Join us as we explore the new boundaries of innovation. \n\nKEY UPDATES:\n- Strategic Synthesis\n- Advanced Networking Nodes\n- Interactive Synthesis\n\nConfirm your admission now. #Eventify #Nexus #Updated`);
                                                    }, 1500);
                                                }}
                                                className="absolute bottom-4 right-4 text-violet-400 p-2 bg-violet-500/10 rounded-lg border border-violet-500/20 hover:text-white transition-colors"
                                            >
                                                <Sparkles className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="col-span-2 btn-premium w-full py-6 flex items-center justify-center gap-4 uppercase font-black text-sm tracking-[0.3em] bg-gradient-to-r from-emerald-600 to-violet-700 shadow-[0_20px_40px_rgba(16,185,129,0.3)]"
                                        >
                                            {processing ? 'SYNCING...' : <><Save className="w-5 h-5" /> Commit Modifications</>}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </GlassCard>
                    </div>

                    {/* Preview Side */}
                    <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-24 animate-in slide-in-from-right duration-700">
                        <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] px-4">Instant Preview</h4>
                        <GlassCard className="p-0 overflow-hidden border-violet-500/30">
                            <div className="h-56 relative bg-slate-900">
                                {previewUrl ? (
                                    <img src={previewUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <ImageIcon className="w-12 h-12 text-slate-800" />
                                    </div>
                                )}
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1 bg-violet-500/90 text-white text-[8px] font-black uppercase rounded-full">
                                        {categories.find(c => c.id == data.category_id)?.name || 'Protocol'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-8 space-y-6 bg-gradient-to-b from-slate-900/50 to-slate-950">
                                <h3 className="text-2xl font-black text-white uppercase tracking-tight line-clamp-1">{data.title || 'EXP_TITLE_NULL'}</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                                        <Calendar className="w-3.5 h-3.5 text-violet-500" />
                                        {data.date || 'TBD'}
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                                        <MapPin className="w-3.5 h-3.5 text-violet-500" />
                                        {data.location || 'THE NEXUS'}
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                                        <Users className="w-3.5 h-3.5 text-violet-500" />
                                        {data.max_participants || '0'} Capacity
                                    </div>
                                </div>
                                <div className="pt-6 border-t border-white/5 flex items-center gap-3">
                                    <div className="w-4 h-4 bg-emerald-500/10 rounded flex items-center justify-center border border-emerald-500/30">
                                        <ShieldCheck className="w-2 h-2 text-emerald-400" />
                                    </div>
                                    <span className="text-[9px] text-emerald-500/60 font-black uppercase tracking-widest">Verified Nexus Node</span>
                                </div>
                            </div>
                        </GlassCard>

                        <div className="bg-white/5 border border-white/5 p-6 rounded-[2rem] flex items-center gap-4">
                            <Zap className="w-6 h-6 text-violet-400 animate-pulse" />
                            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                                Modification Log: All changes are tracked in the <span className="text-white">Nexus Registry</span>. Ensure precision during recalibration.
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}

