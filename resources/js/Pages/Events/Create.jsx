import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import GlassCard from '@/Components/GlassCard';
import { Image as ImageIcon, Sparkles, Send, Calendar, MapPin, Clock, Users, ArrowRight, ArrowLeft, Zap, ShieldCheck, AlertCircle } from 'lucide-react';

import LocationPicker from '@/Components/LocationPicker';
import TextInput from '@/Components/TextInput';
import Select from '@/Components/Select';
import TextArea from '@/Components/TextArea';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function Create({ auth, categories }) {
    const [step, setStep] = useState(1);
    const [previewUrl, setPreviewUrl] = useState(null);

    const { data, setData, post, processing, errors, progress, clearErrors } = useForm({
        title: '',
        description: '',
        date: '',
        start_time: '',
        end_time: '',
        location: '',
        latitude: '',
        longitude: '',
        max_participants: '',
        category_id: '',
        price: '',
        is_early_bird: false,
        early_bird_price: '',
        early_bird_deadline: '',
        early_bird_limit: '',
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
        post(route('events.store'), {
            onSuccess: () => console.log('Nexus Initialized'),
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
                    <h2 className="font-bold text-2xl text-white tracking-tight">Créer un événement</h2>
                    <div className="flex gap-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className={`w-10 h-1.5 rounded-full transition-all duration-500 ${step >= i ? 'bg-violet-500' : 'bg-white/10'}`} />
                        ))}
                    </div>
                </div>
            }
        >
            <Head title="Créer un événement" />

            <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6">
                {Object.keys(errors).length > 0 && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <p className="text-sm text-red-400 font-medium">Veuillez corriger les {Object.keys(errors).length} erreur(s) avant de continuer.</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-12">

                    {/* Form Side */}
                    <div className="lg:col-span-3 space-y-8 animate-in slide-in-from-left duration-700">
                        <div className={`bg-slate-900 border border-white/5 p-8 rounded-[2rem] shadow-xl relative overflow-hidden transition-all duration-500 ${hasErrorsInStep(['title', 'description', 'date', 'start_time', 'end_time', 'location', 'max_participants', 'category_id', 'image']) ? 'border-red-500/20' : ''}`}>
                            {step === 1 && (
                                <div className="space-y-8">
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="w-12 h-12 bg-violet-600/10 rounded-2xl flex items-center justify-center border border-violet-600/20">
                                            <Zap className="text-violet-400 w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white tracking-tight">Étape 1 : Le Concept</h3>
                                            <p className="text-slate-500 text-xs font-medium">Définissez l'identité de votre événement</p>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <InputLabel htmlFor="title" value="Titre de l'événement" />
                                            <TextInput
                                                id="title"
                                                type="text"
                                                className="w-full"
                                                placeholder="Ex: Conférence Tech 2024"
                                                value={data.title}
                                                onChange={e => setData('title', e.target.value)}
                                            />
                                            <InputError message={errors.title} />
                                        </div>

                                        <div className="space-y-2">
                                            <InputLabel value="Image de couverture" />
                                            <div className={`relative group overflow-hidden rounded-2xl border-2 border-dashed border-white/5 hover:border-violet-500/30 transition-all aspect-video flex items-center justify-center bg-slate-950 cursor-pointer ${errors.image ? 'border-red-500/50' : ''}`}>
                                                {previewUrl ? (
                                                    <img src={previewUrl} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                                ) : (
                                                    <div className="text-center">
                                                        <ImageIcon className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                                                        <p className="text-xs text-slate-600 font-bold uppercase tracking-wider">Télécharger une image</p>
                                                    </div>
                                                )}
                                                <input type="file" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                            </div>
                                            <InputError message={errors.image} />
                                        </div>

                                        <button 
                                            type="button" 
                                            onClick={nextStep} 
                                            className="w-full bg-violet-600 hover:bg-violet-500 text-white py-5 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all shadow-lg shadow-violet-600/10"
                                        >
                                            Étape suivante <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="flex items-center gap-4 mb-8">
                                        <button onClick={prevStep} className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors">
                                            <ArrowLeft className="w-5 h-5" />
                                        </button>
                                        <div>
                                            <h3 className="text-xl font-bold text-white tracking-tight">Étape 2 : Date & Lieu</h3>
                                            <p className="text-slate-500 text-xs font-medium">Quand et où se déroule l'événement ?</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="col-span-2">
                                            <InputLabel htmlFor="date" value="Date" />
                                            <TextInput id="date" type="date" className="w-full" value={data.date} onChange={e => setData('date', e.target.value)} />
                                            <InputError message={errors.date} />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="start_time" value="Heure de début" />
                                            <TextInput id="start_time" type="time" className="w-full" value={data.start_time} onChange={e => setData('start_time', e.target.value)} />
                                            <InputError message={errors.start_time} />
                                        </div>
                                        <div>
                                            <InputLabel htmlFor="end_time" value="Heure de fin" />
                                            <TextInput id="end_time" type="time" className="w-full" value={data.end_time} onChange={e => setData('end_time', e.target.value)} />
                                            <InputError message={errors.end_time} />
                                        </div>
                                        <div className="col-span-2">
                                            <InputLabel value="Localisation & Carte" />

                                            <LocationPicker
                                                latitude={data.latitude}
                                                longitude={data.longitude}
                                                address={data.location}
                                                onLocationSelect={handleLocationSelect}
                                                onAddressChange={(val) => setData('location', val)}
                                                error={errors.location || errors.latitude}
                                            />
                                            <InputError message={errors.location} />
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={nextStep} 
                                            className="col-span-2 bg-violet-600 hover:bg-violet-500 text-white py-5 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all shadow-lg shadow-violet-600/10"
                                        >
                                            Dernière étape <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                                    <div className="flex items-center gap-4 mb-8">
                                        <button onClick={prevStep} className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors">
                                            <ArrowLeft className="w-5 h-5" />
                                        </button>
                                        <div>
                                            <h3 className="text-xl font-bold text-white tracking-tight">Étape 3 : Paramètres finaux</h3>
                                            <p className="text-slate-500 text-xs font-medium">Configurez les derniers détails</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="col-span-2 md:col-span-1">
                                            <InputLabel htmlFor="category_id" value="Catégorie" />
                                            <Select 
                                                id="category_id"
                                                className="w-full" 
                                                value={data.category_id} 
                                                onChange={e => setData('category_id', e.target.value)}
                                            >
                                                <option value="">Sélectionner une catégorie</option>
                                                {categories.map(cat => <option key={cat.id} value={cat.id} className="bg-slate-900">{cat.name}</option>)}
                                            </Select>
                                            <InputError message={errors.category_id} />
                                        </div>
                                        <div className="col-span-2 md:col-span-1">
                                            <InputLabel htmlFor="max_participants" value="Capacité maximale" />
                                            <TextInput 
                                                id="max_participants"
                                                type="number" 
                                                className="w-full" 
                                                placeholder="100" 
                                                value={data.max_participants} 
                                                onChange={e => setData('max_participants', e.target.value)} 
                                            />
                                            <InputError message={errors.max_participants} />
                                        </div>

                                        {/* Pricing Section */}
                                        <div className="col-span-2 border-t border-white/5 pt-8 mt-4">
                                            <h4 className="text-white text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-violet-400" /> 
                                                Billetterie
                                            </h4>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                                                <div className="space-y-2">
                                                    <InputLabel htmlFor="price" value="Prix Standard (€)" />
                                                    <div className="relative group">
                                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold group-focus-within:text-violet-400 transition-colors">€</span>
                                                        <TextInput 
                                                            id="price"
                                                            type="number" 
                                                            step="0.01" 
                                                            className="w-full pl-10" 
                                                            placeholder="0.00" 
                                                            value={data.price} 
                                                            onChange={e => setData('price', e.target.value)} 
                                                        />
                                                    </div>
                                                    <InputError message={errors.price} />
                                                </div>

                                                <div className="flex items-center h-14">
                                                    <label className="flex items-center gap-4 cursor-pointer group">
                                                        <input
                                                            type="checkbox"
                                                            checked={data.is_early_bird}
                                                            onChange={e => setData('is_early_bird', e.target.checked)}
                                                            className="w-5 h-5 rounded border-white/20 text-violet-600 focus:ring-violet-500 bg-slate-950 transition-all"
                                                        />
                                                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider group-hover:text-white transition-colors">Activer le tarif Early Bird</span>
                                                    </label>
                                                </div>

                                                {data.is_early_bird && (
                                                    <div className="col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 p-8 rounded-[2rem] bg-violet-500/[0.02] border border-violet-500/10 animate-in fade-in slide-in-from-top-2">
                                                        <div className="space-y-2">
                                                            <InputLabel value="Prix Early Bird (€)" />
                                                            <TextInput type="number" step="0.01" className="w-full" placeholder="0.00" value={data.early_bird_price} onChange={e => setData('early_bird_price', e.target.value)} />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <InputLabel value="Date limite" />
                                                            <TextInput type="date" className="w-full" value={data.early_bird_deadline} onChange={e => setData('early_bird_deadline', e.target.value)} />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <InputLabel value="Places" />
                                                            <TextInput type="number" className="w-full" placeholder="50" value={data.early_bird_limit} onChange={e => setData('early_bird_limit', e.target.value)} />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="col-span-2 space-y-2 relative">
                                            <InputLabel htmlFor="description" value="Description de l'événement" />
                                            <div className="relative">
                                                <textarea 
                                                    id="description"
                                                    className={`w-full bg-slate-950 border-white/10 rounded-xl p-5 h-40 text-white font-medium focus:border-violet-500/50 focus:ring-0 ${errors.description ? 'border-red-500/50' : ''}`} 
                                                    placeholder="Décrivez votre événement en détail..." 
                                                    value={data.description} 
                                                    onChange={e => setData('description', e.target.value)} 
                                                />
                                                {errors.description && <p className="text-red-500 text-xs mt-1 ml-1 font-medium">{errors.description}</p>}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (!data.title) return alert("Donnez d'abord un titre à votre événement !");
                                                        setData('description', '✨ GÉNÉRATION IA EN COURS...');
                                                        setTimeout(() => {
                                                            setData('description', `Préparez-vous pour ${data.title || 'un événement exceptionnel'} !\n\nRejoignez-nous pour une expérience unique au cœur de l'innovation. Un moment privilégié pour se rencontrer, échanger et découvrir de nouvelles perspectives.\n\nAU PROGRAMME :\n- Networking de haut niveau\n- Sessions interactives\n- Découvertes exclusives\n\nRéservez votre place dès maintenant ! #Eventify #Innovation`);
                                                        }, 1500);
                                                    }}
                                                    className="absolute bottom-6 right-6 text-violet-400 p-2.5 bg-violet-600/10 rounded-xl border border-violet-600/20 hover:text-white transition-all hover:bg-violet-600"
                                                    title="Générer avec l'IA"
                                                >
                                                    <Sparkles className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="col-span-2 w-full py-6 bg-violet-600 hover:bg-violet-500 text-white rounded-2xl flex items-center justify-center gap-4 font-bold uppercase tracking-widest text-sm transition-all shadow-xl shadow-violet-600/20"
                                        >
                                            {processing ? 'PUBLICATION...' : <><Send className="w-5 h-5" /> Publier l'événement</>}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Preview Side */}
                    <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-12 animate-in slide-in-from-right duration-700">
                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-4">Aperçu direct</h4>
                        
                        <div className="bg-slate-900 border border-violet-500/30 rounded-[2rem] overflow-hidden shadow-2xl">
                            <div className="h-56 relative bg-slate-950">
                                {previewUrl ? (
                                    <img src={previewUrl} className="w-full h-full object-cover grayscale brightness-75 transition-all hover:grayscale-0" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-800">
                                        <ImageIcon className="w-12 h-12" />
                                    </div>
                                )}
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1 bg-violet-600 text-white text-[8px] font-bold uppercase tracking-widest rounded-lg backdrop-blur-xl">
                                        {categories.find(c => c.id == data.category_id)?.name || 'Catégorie'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-8 space-y-6">
                                <h3 className="text-2xl font-bold text-white tracking-tight line-clamp-2">{data.title || 'Titre de l\'événement'}</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                                        <Calendar className="w-4 h-4 text-violet-500" />
                                        {data.date ? new Date(data.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Date à définir'}
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                                        <MapPin className="w-4 h-4 text-violet-500" />
                                        {data.location || 'Lieu à définir'}
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                                        <Users className="w-4 h-4 text-violet-500" />
                                        {data.max_participants || '0'} places disponibles
                                    </div>
                                </div>
                                <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Événement vérifié</span>
                                    </div>
                                    <div className="text-violet-400 font-bold">
                                        {data.price ? `${data.price}€` : 'Gratuit'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900/50 border border-white/5 p-6 rounded-2xl flex items-center gap-4">
                            <Sparkles className="w-6 h-6 text-violet-400" />
                            <p className="text-[10px] text-slate-500 leading-relaxed font-medium mt-1">
                                Conseil : Une description claire et des visuels de haute qualité augmentent le taux de participation de <span className="text-white">400%</span>.
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}

