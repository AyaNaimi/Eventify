import React, { useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Sparkles, User, Mail, Lock, ArrowRight, Shield } from 'lucide-react';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        return () => {
            reset('password', 'password_confirmation');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('register'));
    };

    return (
        <GuestLayout>
            <Head title="Inscription" />

            <div className="w-full max-w-lg mx-auto relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600/10 rounded-2xl border border-violet-600/20 mb-6">
                        <Sparkles className="w-8 h-8 text-violet-500" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Créer un compte</h1>
                    <p className="text-slate-500 text-sm font-medium">Rejoignez Eventify pour découvrir et créer des événements</p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <div className="space-y-2">
                        <InputLabel htmlFor="name" value="Nom complet" />
                        <div className="relative group">
                            <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
                            <TextInput
                                id="name"
                                name="name"
                                value={data.name}
                                className="w-full pl-12"
                                placeholder="Votre nom"
                                autoComplete="name"
                                isFocused={true}
                                onChange={(e) => setData('name', e.target.value)}
                                required
                            />
                        </div>
                        <InputError message={errors.name} />
                    </div>

                    <div className="space-y-2">
                        <InputLabel htmlFor="email" value="Adresse E-mail" />
                        <div className="relative group">
                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
                            <TextInput
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                className="w-full pl-12"
                                placeholder="votre@mail.com"
                                autoComplete="username"
                                onChange={(e) => setData('email', e.target.value)}
                                required
                            />
                        </div>
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <InputLabel htmlFor="password" value="Mot de passe" />
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
                                <TextInput
                                    id="password"
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    className="w-full pl-12"
                                    autoComplete="new-password"
                                    onChange={(e) => setData('password', e.target.value)}
                                    required
                                />
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        <div className="space-y-2">
                            <InputLabel htmlFor="password_confirmation" value="Confirmation" />
                            <div className="relative group">
                                <Shield className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
                                <TextInput
                                    id="password_confirmation"
                                    type="password"
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    className="w-full pl-12"
                                    autoComplete="new-password"
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    required
                                />
                            </div>
                            <InputError message={errors.password_confirmation} />
                        </div>
                    </div>

                    <PrimaryButton className="w-full py-4 rounded-xl bg-violet-600 text-white hover:bg-violet-500 transition-all flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-widest disabled:opacity-50" disabled={processing}>
                        <span>Créer mon compte</span>
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryButton>
                </form>

                <div className="mt-10 pt-10 border-t border-white/5 text-center">
                    <p className="text-sm text-slate-500">
                        Déjà un compte ?{' '}
                        <Link href={route('login')} className="text-violet-400 hover:text-violet-300 font-bold transition-colors">Se connecter</Link>
                    </p>
                </div>
            </div>
        </GuestLayout>
    );
}
