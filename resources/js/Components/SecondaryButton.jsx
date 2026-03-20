import React from 'react';

export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            type={type}
            className={
                `inline-flex items-center rounded-lg border border-purple-500/30 bg-slate-800/50 hover:bg-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-purple-300 shadow-md shadow-purple-500/10 transition duration-150 ease-in-out hover:border-purple-500/50 hover:text-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900 active:scale-95 ${disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}

