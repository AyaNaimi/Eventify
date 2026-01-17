import React from 'react';

const Skeleton = ({ className, ...props }) => {
    return (
        <div
            className={`animate-pulse bg-white/5 rounded-2xl ${className}`}
            {...props}
        />
    );
};

export default Skeleton;
