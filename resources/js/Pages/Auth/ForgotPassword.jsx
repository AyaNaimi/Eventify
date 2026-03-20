import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import { Mail, ArrowRight, Zap, Key } from 'lucide-react';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Mot de passe oublié" />

            <div className="w-full max-w-md mx-auto relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600/10 rounded-2xl border border-violet-600/20 mb-6">
                        <Key className="w-8 h-8 text-violet-400" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Mot de passe oublié ?</h1>
                    <p className="text-slate-500 text-sm font-medium">Entrez votre email pour recevoir un lien de réinitialisation</p>
                </div>

                {status && (
                    <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-medium text-center">
                        {status}
                    </div>
                )}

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
                                isFocused={true}
                                onChange={(e) => setData('email', e.target.value)}
                            />
                        </div>
                        <InputError message={errors.email} />
                    </div>

                    <PrimaryButton className="w-full group" disabled={processing}>
                        <span>Envoyer le lien</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </PrimaryButton>
                    
                    <div className="text-center pt-6">
                        <Link href={route('login')} className="text-[10px] font-bold uppercase tracking-widest text-slate-600 hover:text-white transition-colors">Retour à la connexion</Link>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}
