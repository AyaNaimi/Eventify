import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function MagneticText({ text, className }) {
    return (
        <span className={`block overflow-hidden ${className}`}>
            {text.split('').map((char, index) => (
                <MagneticChar key={index} char={char} />
            ))}
        </span>
    );
}

const MagneticChar = ({ char }) => {
    const ref = useRef(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const springConfig = { damping: 20, stiffness: 300 };
    const springX = useSpring(x, springConfig);
    const springY = useSpring(y, springConfig);

    const handleMouseMove = (e) => {
        if (!ref.current) return;
        const { clientX, clientY } = e;
        const { left, top, width, height } = ref.current.getBoundingClientRect();

        const centerX = left + width / 2;
        const centerY = top + height / 2;

        const distanceX = clientX - centerX;
        const distanceY = clientY - centerY;

        if (Math.abs(distanceX) < 100 && Math.abs(distanceY) < 100) {
            x.set(distanceX * 0.4);
            y.set(distanceY * 0.4);
        } else {
            x.set(0);
            y.set(0);
        }
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.span
            ref={ref}
            className="inline-block"
            style={{ 
                x: springX, 
                y: springY,
                willChange: 'transform' 
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            {char === ' ' ? '\u00A0' : char}
        </motion.span>
    );
}
