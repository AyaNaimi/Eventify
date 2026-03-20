import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Mail, CheckCircle2, ArrowRight, LogOut } from 'lucide-react';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Vérification Email" />

            <div className="w-full max-w-md mx-auto relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600/10 rounded-2xl border border-violet-600/20 mb-6">
                        <Mail className="w-8 h-8 text-violet-400" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Vérifiez votre email</h1>
                    <p className="text-slate-500 text-sm font-medium">Merci de nous avoir rejoint ! Un lien de vérification vous a été envoyé.</p>
                </div>

                {status === 'verification-link-sent' && (
                    <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm font-medium text-center flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Un nouveau lien a été envoyé.
                    </div>
                )}

                <form onSubmit={submit} className="space-y-6">
                    <PrimaryButton className="w-full py-4 rounded-xl bg-violet-600 text-white hover:bg-violet-500 transition-all flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-widest disabled:opacity-50" disabled={processing}>
                        <span>Renvoyer l'email</span>
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryButton>

                    <div className="text-center pt-6">
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-600 hover:text-white transition-colors"
                        >
                            <LogOut className="w-4 h-4" /> Se déconnecter
                        </Link>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}
