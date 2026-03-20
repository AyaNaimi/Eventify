import React, { useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Zap, Mail, Lock, ArrowRight, Github, Chrome } from 'lucide-react';
import TextInput from '@/Components/TextInput';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    useEffect(() => {
        return () => {
            reset('password');
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <GuestLayout>
            <Head title="Connexion" />

            <div className="w-full max-w-md mx-auto relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600/10 rounded-2xl border border-violet-600/20 mb-6">
                        <Zap className="w-8 h-8 text-violet-500" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Bienvenue</h1>
                    <p className="text-slate-500 text-sm font-medium">Connectez-vous pour accéder à votre espace</p>
                </div>

                {status && <div className="mb-4 font-medium text-sm text-green-400 text-center">{status}</div>}

                <form onSubmit={submit} className="space-y-6">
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
                                placeholder="votre@email.com"
                                autoComplete="username"
                                isFocused={true}
                                onChange={(e) => setData('email', e.target.value)}
                            />
                        </div>
                        <InputError message={errors.email} />
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                            <InputLabel htmlFor="password" value="Mot de passe" />
                            {canResetPassword && (
                                <Link href={route('password.request')} className="text-[10px] font-bold uppercase tracking-wider text-slate-600 hover:text-white transition-colors">Oublié ?</Link>
                            )}
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
                            <TextInput
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                className="w-full pl-12"
                                placeholder="••••••••••••"
                                autoComplete="current-password"
                                onChange={(e) => setData('password', e.target.value)}
                            />
                        </div>
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center gap-3 px-1">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="w-4 h-4 rounded bg-slate-900 border-white/10 text-violet-600 focus:ring-offset-black"
                        />
                        <span className="text-xs font-medium text-slate-500">Se souvenir de moi</span>
                    </div>

                    <PrimaryButton className="w-full py-4 rounded-xl bg-violet-600 text-white hover:bg-violet-500 transition-all flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-widest disabled:opacity-50" disabled={processing}>
                        <span>Se connecter</span>
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryButton>
                </form>

                <div className="mt-10 pt-10 border-t border-white/5 text-center">
                    <p className="text-sm text-slate-500 mb-6">Ou continuez avec</p>

                    <div className="grid grid-cols-2 gap-4 mb-10">
                        <button className="flex items-center justify-center gap-3 py-3 bg-slate-900 border border-white/10 rounded-xl hover:bg-slate-800 transition-all text-xs font-bold uppercase tracking-wider group">
                            <Chrome className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" /> Google
                        </button>
                        <button className="flex items-center justify-center gap-3 py-3 bg-slate-900 border border-white/10 rounded-xl hover:bg-slate-800 transition-all text-xs font-bold uppercase tracking-wider group">
                            <Github className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" /> GitHub
                        </button>
                    </div>

                    <p className="text-sm text-slate-500">
                        Pas encore de compte ?{' '}
                        <Link href={route('register')} className="text-violet-400 hover:text-violet-300 font-bold transition-colors">Créer un profil</Link>
                    </p>
                </div>
            </div>
        </GuestLayout>
    );
}
