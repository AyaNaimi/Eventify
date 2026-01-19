import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumCard({ children, className = '', delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: delay, ease: "easeOut" }}
            whileHover={{ y: -5, boxShadow: "0 20px 40px -10px rgba(79, 70, 229, 0.4)" }}
            className={`glass-premium p-6 relative overflow-hidden group ${className}`}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10">
                {children}
            </div>

            {/* Shimmer effect on hover */}
            <motion.div
                className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent"
                style={{ skewX: '-20deg' }}
            />
        </motion.div>
    );
}
