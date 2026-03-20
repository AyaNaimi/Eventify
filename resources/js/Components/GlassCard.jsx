import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', hover = true, delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8, delay: delay, ease: [0.16, 1, 0.3, 1] }}
            className={`premium-card p-6 relative overflow-hidden group ${className}`}
        >
            {/* Subtle radial glow on hover */}
            <div className="absolute inset-0 bg-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

            <div className="relative z-10">
                {children}
            </div>

            {/* Refined Shimmer */}
            {hover && (
                <div
                    className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent pointer-events-none"
                    style={{ skewX: '-25deg' }}
                />
            )}
        </motion.div>
    );
};

export default GlassCard;
