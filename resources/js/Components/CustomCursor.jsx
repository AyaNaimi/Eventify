import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import classNames from 'classnames';

export default function CustomCursor() {
    const [cursorText, setCursorText] = useState('');
    const [cursorVariant, setCursorVariant] = useState('default');

    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);

    const springConfig = { damping: 25, stiffness: 700 };
    const cursorXSpring = useSpring(cursorX, springConfig);
    const cursorYSpring = useSpring(cursorY, springConfig);

    useEffect(() => {
        const moveCursor = (e) => {
            cursorX.set(e.clientX - 16);
            cursorY.set(e.clientY - 16);
        };

        const handleMouseOver = (e) => {
            const target = e.target;

            // Check for data-cursor attributes
            const cursorType = target.closest('[data-cursor]')?.getAttribute('data-cursor');
            const scrollText = target.closest('[data-cursor-text]')?.getAttribute('data-cursor-text');

            if (cursorType) {
                setCursorVariant(cursorType);
            } else if (target.tagName.toLowerCase() === 'a' || target.tagName.toLowerCase() === 'button' || target.closest('a') || target.closest('button')) {
                setCursorVariant('pointer');
            } else {
                setCursorVariant('default');
            }

            if (scrollText) {
                setCursorText(scrollText);
            } else {
                setCursorText('');
            }
        };

        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mouseover', handleMouseOver);
        };
    }, []);

    const variants = {
        default: {
            height: 32,
            width: 32,
            backgroundColor: "rgba(109, 0, 26, 0.3)", // burgundy transparent
            border: "1px solid rgba(255, 255, 255, 0.2)",
            mixBlendMode: "screen"
        },
        pointer: {
            height: 48,
            width: 48,
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(109, 0, 26, 0.5)",
            mixBlendMode: "screen"
        },
        text: {
            height: 100,
            width: 100,
            backgroundColor: "#0f766e", // burgundy
            mixBlendMode: "normal",
            border: "none"
        },
        zoom: {
            height: 80,
            width: 80,
            backgroundColor: "rgba(255, 255, 255, 0.2)",
            backdropFilter: "blur(2px)",
            border: "1px solid rgba(255, 255, 255, 0.5)",
            mixBlendMode: "overlay",
            scale: 1.5
        }
    };

    return (
        <motion.div
            className="fixed top-0 left-0 z-[9999] rounded-full pointer-events-none flex items-center justify-center text-white font-bold uppercase tracking-widest text-[10px] text-center hidden md:flex"
            style={{
                translateX: cursorXSpring,
                translateY: cursorYSpring,
            }}
            variants={variants}
            animate={cursorVariant}
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
        >
            <span className="pointer-events-none select-none">{cursorText}</span>
        </motion.div>
    );
}

