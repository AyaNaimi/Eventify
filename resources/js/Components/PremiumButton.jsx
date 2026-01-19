import React from 'react';
import { motion } from 'framer-motion';
import { Link } from '@inertiajs/react';

export default function PremiumButton({ children, href, onClick, className = '', ...props }) {
    const classNames = `btn-premium flex items-center justify-center gap-2 relative overflow-hidden group ${className}`;

    const content = (
        <>
            <motion.div
                className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />
            <span className="relative z-10 flex items-center gap-2 font-bold tracking-wide">
                {children}
            </span>
            <motion.div
                className="absolute inset-0 bg-white/20 -translate-x-full"
                whileHover={{ x: '100%' }}
                transition={{ duration: 0.5 }}
            />
        </>
    );

    const animationProps = {
        whileHover: { scale: 1.05 },
        whileTap: { scale: 0.95 },
        transition: { type: "spring", stiffness: 400, damping: 10 }
    };

    if (href) {
        return (
            <motion.div {...animationProps} className="inline-block">
                <Link href={href} className={classNames} {...props}>
                    {content}
                </Link>
            </motion.div>
        );
    }

    return (
        <motion.button
            className={classNames}
            onClick={onClick}
            {...animationProps}
            {...props}
        >
            {content}
        </motion.button>
    );
}
