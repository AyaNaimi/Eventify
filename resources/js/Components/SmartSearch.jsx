import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { router } from '@inertiajs/react';

export default function SmartSearch({ initialValue = '' }) {
    const [query, setQuery] = useState(initialValue);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query.length >= 2) {
                setLoading(true);
                setIsOpen(true);
                window.axios.get(route('api.search'), { params: { q: query } })
                    .then(res => {
                        setResults(res.data);
                        setLoading(false);
                    })
                    .catch(() => setLoading(false));
            } else {
                setResults([]);
                setIsOpen(false);
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [query]);

    const handleSelect = (slug) => {
        router.visit(route('events.show', slug));
        setIsOpen(false);
    };

    return (
        <div ref={wrapperRef} className="relative max-w-4xl mx-auto mb-20 group z-50">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
            <div className="relative flex items-center bg-slate-900/90 border border-white/10 rounded-[2rem] p-2 pr-6">
                <div className="pl-6 pr-4">
                    {loading ? <Loader2 className="text-indigo-500 w-6 h-6 animate-spin" /> : <Search className="text-slate-500 w-6 h-6" />}
                </div>
                <input
                    type="text"
                    placeholder="Instant Search (Algolia-style)..."
                    className="bg-transparent border-0 focus:ring-0 text-white text-lg w-full py-4 placeholder:text-slate-600"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                />
                <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-slate-500 text-xs">
                    <kbd>CTRL</kbd> K
                </div>
            </div>

            {/* Results Dropdown */}
            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-4 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 p-2">
                    {results.length > 0 ? (
                        <>
                            <div className="px-6 py-4 border-b border-white/5 text-[10px] uppercase font-black tracking-widest text-slate-500 flex justify-between items-center">
                                <span>Pulse Hits</span>
                                <span className="bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded text-[9px]">{results.length} results</span>
                            </div>
                            <div className="p-2">
                                {results.map(event => (
                                    <button
                                        key={event.id}
                                        onClick={() => handleSelect(event.slug)}
                                        className="w-full flex items-center gap-4 p-4 hover:bg-white/5 rounded-2xl transition-all group/item text-left"
                                    >
                                        <div className="w-12 h-12 rounded-xl bg-slate-800 overflow-hidden relative border border-white/10 group-hover/item:border-indigo-500/50">
                                            {event.image ? (
                                                <img src={event.image} className="w-full h-full object-cover" alt="" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-600">
                                                    <Search className="w-4 h-4" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold text-sm mb-1 group-hover/item:text-indigo-400 transition-colors">{event.title}</h4>
                                            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{event.date} • {event.category}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="p-12 text-center text-slate-500">
                            {query.length > 2 ? 'No signals found in the network.' : 'Type to scan the network...'}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
