import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, CheckCircle, XCircle, Zap, ArrowLeft, Flashlight, AlertTriangle } from 'lucide-react';
import { Scanner as QrScanner } from '@yudiel/react-qr-scanner';

export default function ScannerPage() {
    const [scanned, setScanned] = useState(null); // 'success' | 'error' | null
    const [scanResult, setScanResult] = useState(null);
    const [scanCount, setScanCount] = useState(0);
    const [isScanning, setIsScanning] = useState(true);
    const [error, setError] = useState(null);

    // Web Audio Context for Beeps
    const audioContextRef = useRef(null);

    useEffect(() => {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }, []);

    const playSound = (type) => {
        if (!audioContextRef.current) return;
        const ctx = audioContextRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'success') {
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.1);
        } else {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, ctx.currentTime);
            osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.3);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + 0.3);
        }
    };

    const handleScan = async (detectedCodes) => {
        if (!isScanning || !detectedCodes || detectedCodes.length === 0) return;

        const code = detectedCodes[0].rawValue;
        setIsScanning(false);

        try {
            // Real Backend Verification
            const response = await window.axios.post(route('tickets.verify'), { token: code });

            setScanned('success');
            setScanResult(`Welcome, ${response.data.user}! (${response.data.event})`);
            playSound('success');
            setScanCount(prev => prev + 1);

        } catch (err) {
            console.error(err);
            setScanned('error');
            // Extract error message from backend if available, otherwise show code
            const msg = err.response?.data?.message || `Invalid / Unknown Token: ${code}`;
            setScanResult(msg);
            playSound('error');
        }

        setTimeout(() => {
            setScanned(null);
            setScanResult(null);
            setIsScanning(true);
        }, 3500); // Give enough time to read the result
    };

    const handleError = (error) => {
        console.error(error);
        setError("Camera Access Denied or Issue detected.");
    };

    return (
        <div className="min-h-screen bg-black text-white relative overflow-hidden font-sans selection:bg-indigo-500/30">
            <Head title="Kiosk Scanner" />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black" />

            <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent">
                <button onClick={() => window.history.back()} className="p-2 bg-white/10 rounded-full backdrop-blur-md border border-white/10 active:scale-95 transition-transform">
                    <ArrowLeft className="w-6 h-6 text-white" />
                </button>
                <div className="flex flex-col items-center">
                    <span className="text-xs font-bold tracking-[0.2em] text-indigo-400 uppercase">Eventify Kiosk</span>
                    <span className="text-sm font-medium text-white/60">Entrance A</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/10 backdrop-blur-md">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Live Cam</span>
                </div>
            </div>

            <div className="relative flex flex-col items-center justify-center h-screen w-full z-10 px-4">

                {error ? (
                    <div className="text-center p-6 bg-red-500/10 border border-red-500/20 rounded-2xl max-w-sm">
                        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                        <h3 className="text-red-400 font-bold uppercase tracking-widest mb-2">System Error</h3>
                        <p className="text-red-300/80 text-sm">{error}</p>
                        <p className="text-xs text-white/40 mt-4">Ensure you are using HTTPS and have granted camera permissions.</p>
                    </div>
                ) : (
                    <div className="relative w-full max-w-sm aspect-square bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                        {/* Scanner Component */}
                        <div className="absolute inset-0 z-0">
                            <QrScanner
                                onScan={handleScan}
                                onError={handleError}
                                components={{
                                    audio: false, // We control audio manually
                                    onOff: true,
                                    tracker: false
                                }}
                                styles={{
                                    container: { width: '100%', height: '100%' },
                                    video: { width: '100%', height: '100%', objectFit: 'cover' }
                                }}
                            />
                        </div>

                        {/* Overlay UI */}
                        <div className="absolute inset-0 z-10 pointer-events-none">
                            {/* Corner Guides */}
                            <div className="absolute top-4 left-4 w-12 h-12 border-l-4 border-t-4 border-indigo-500 rounded-tl-xl" />
                            <div className="absolute top-4 right-4 w-12 h-12 border-r-4 border-t-4 border-indigo-500 rounded-tr-xl" />
                            <div className="absolute bottom-4 left-4 w-12 h-12 border-l-4 border-b-4 border-indigo-500 rounded-bl-xl" />
                            <div className="absolute bottom-4 right-4 w-12 h-12 border-r-4 border-b-4 border-indigo-500 rounded-br-xl" />

                            {/* Scan Line */}
                            {isScanning && (
                                <motion.div
                                    initial={{ top: "10%" }}
                                    animate={{ top: "90%" }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute left-4 right-4 h-0.5 bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,1)]"
                                />
                            )}
                        </div>

                        {/* Result Overlay */}
                        <AnimatePresence>
                            {scanned && (
                                <motion.div
                                    initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                                    animate={{ opacity: 1, backdropFilter: "blur(8px)" }}
                                    exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                                    className="absolute inset-0 z-20 bg-black/60 flex flex-col items-center justify-center p-6 text-center"
                                >
                                    {scanned === 'success' ? (
                                        <motion.div
                                            initial={{ scale: 0.5 }}
                                            animate={{ scale: 1 }}
                                            className="bg-green-500/20 p-6 rounded-full border border-green-500/50 mb-4"
                                        >
                                            <CheckCircle className="w-16 h-16 text-green-400" />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            initial={{ scale: 0.5 }}
                                            animate={{ scale: 1 }}
                                            className="bg-red-500/20 p-6 rounded-full border border-red-500/50 mb-4"
                                        >
                                            <XCircle className="w-16 h-16 text-red-400" />
                                        </motion.div>
                                    )}
                                    <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-1">{scanned === 'success' ? 'Access Granted' : 'Access Denied'}</h2>
                                    <p className="text-white/70 text-sm font-medium">{scanResult}</p>
                                    {scanned === 'error' && (
                                        <p className="text-xs text-slate-500 mt-2 font-mono bg-black/50 px-2 py-1 rounded">
                                            Raw: {scanResult}
                                        </p>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                <p className="mt-8 text-slate-500 text-xs font-black uppercase tracking-[0.2em] animate-pulse">
                    {isScanning ? 'Searching for Quantum Tokens...' : 'Processing...'}
                </p>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-8 flex justify-center pb-12 bg-gradient-to-t from-black/90 to-transparent z-20">
                <div className="glass-premium px-8 py-3 flex items-center gap-4 rounded-full">
                    <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Total Scanned</span>
                    <span className="text-xl font-black text-white">{scanCount}</span>
                </div>
            </div>
        </div>
    );
}
