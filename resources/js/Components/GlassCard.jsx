import React from 'react';

const GlassCard = ({ children, className = '', hover = true }) => {
    return (
        <div className={`glass-card p-6 ${hover ? 'hover:bg-white/15 transition-all duration-300' : ''} ${className}`}>
            {children}
        </div>
    );
};

export default GlassCard;
