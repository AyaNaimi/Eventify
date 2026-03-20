import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Confirmation" />

            <div className="w-full max-w-md mx-auto relative z-10">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-violet-600/10 rounded-2xl border border-violet-600/20 mb-6">
                        <Lock className="w-8 h-8 text-violet-400" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Zone Sécurisée</h1>
                    <p className="text-slate-500 text-sm font-medium">Veuillez confirmer votre mot de passe pour continuer</p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <div className="space-y-2">
                        <InputLabel htmlFor="password" value="Mot de passe" className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1" />
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-violet-400 transition-colors" />
                            <TextInput
                                id="password"
                                type="password"
                                name="password"
                                value={data.password}
                                className="w-full py-4 pl-12 pr-5 text-sm"
                                isFocused={true}
                                onChange={(e) => setData('password', e.target.value)}
                            />
                        </div>
                        <InputError message={errors.password} className="mt-2 ml-1" />
                    </div>

                    <PrimaryButton className="w-full py-4 rounded-xl bg-violet-600 text-white hover:bg-violet-500 transition-all flex justify-center items-center gap-2 text-xs font-bold uppercase tracking-widest disabled:opacity-50" disabled={processing}>
                        <span>Confirmer</span>
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryButton>
                </form>
            </div>
        </GuestLayout>
    );
}
