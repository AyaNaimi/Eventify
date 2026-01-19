import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', hover = true, delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5, delay: delay, ease: "easeOut" }}
            whileHover={hover ? { y: -5, boxShadow: "0 20px 40px -10px rgba(79, 70, 229, 0.4)" } : {}}
            className={`glass-card p-6 relative overflow-hidden group ${className}`}
        >
            {/* Dynamic background gradient for premium feel */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10">
                {children}
            </div>

            {/* Shimmer effect */}
            {hover && (
                <motion.div
                    className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent"
                    style={{ skewX: '-20deg' }}
                />
            )}
        </motion.div>
    );
};

export default GlassCard;
