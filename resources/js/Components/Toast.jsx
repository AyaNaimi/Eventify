import React, { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { CheckCircle, XCircle } from 'lucide-react';

const Toast = () => {
    const { flash } = usePage().props;
    const [show, setShow] = React.useState(false);
    const [msg, setMsg] = React.useState('');
    const [type, setType] = React.useState('success');

    useEffect(() => {
        if (flash?.success) {
            setMsg(flash.success);
            setType('success');
            setShow(true);
            const timer = setTimeout(() => setShow(false), 5000);
            return () => clearTimeout(timer);
        }
        if (flash?.error) {
            setMsg(flash.error);
            setType('error');
            setShow(true);
            const timer = setTimeout(() => setShow(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    if (!show) return null;

    return (
        <div className="fixed bottom-8 right-8 z-[100] animate-in fade-in slide-in-from-bottom-5 duration-300">
            <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl backdrop-blur-xl border shadow-2xl ${type === 'success' ? 'bg-green-500/20 border-green-500/20 text-green-400' : 'bg-red-500/20 border-red-500/20 text-red-400'
                }`}>
                {type === 'success' ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                <p className="font-bold text-sm">{msg}</p>
                <button onClick={() => setShow(false)} className="ml-4 hover:opacity-70 transition-opacity">
                    <XCircle className="w-4 h-4 opacity-50" />
                </button>
            </div>
        </div>
    );
};

export default Toast;
