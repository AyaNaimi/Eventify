import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import { User } from 'lucide-react';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                        <User className="text-primary w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-primary font-bold uppercase tracking-[0.2em] text-[10px] mb-1">Account</p>
                        <h2 className="text-4xl font-serif tracking-tight text-foreground leading-none">
                            Identity <span className="text-muted-foreground italic">&</span> Security
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Profile" />

            <div className="max-w-7xl mx-auto space-y-8">
                <div className="premium-card p-6 sm:p-10">
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-xl"
                    />
                </div>

                <div className="premium-card p-6 sm:p-10">
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                <div className="premium-card p-6 sm:p-10 border-destructive/20 bg-destructive/[0.02]">
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
