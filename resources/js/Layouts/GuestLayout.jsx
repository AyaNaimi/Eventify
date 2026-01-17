import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';
import Toast from '@/Components/Toast';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center pt-6 sm:justify-center sm:pt-0">
            <Toast />
            <div className="animate-float">
                <Link href="/" className="flex flex-col items-center gap-4 group">
                    <div className="p-4 bg-white/5 rounded-3xl group-hover:bg-white/10 transition-colors backdrop-blur-md">
                        <ApplicationLogo className="h-16 w-16 fill-current text-indigo-500" />
                    </div>
                </Link>
            </div>

            <div className="mt-8 w-full px-6 py-8 glass-card sm:max-w-md">
                {children}
            </div>
        </div>
    );
}
