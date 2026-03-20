import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';

const useMedia = (queries, values, defaultValue) => {
    const isServer = typeof window === 'undefined';
    const get = () => {
        if (isServer) return defaultValue;
        const index = queries.findIndex(q => matchMedia(q).matches);
        return index !== -1 ? values[index] : defaultValue;
    };

    const [value, setValue] = useState(get);

    useEffect(() => {
        if (isServer) return;
        const handler = () => setValue(get);
        queries.forEach(q => {
            try {
                matchMedia(q).addEventListener('change', handler)
            } catch (e) {
                // Fallback for older browsers
                matchMedia(q).addListener(handler)
            }
        });
        return () => queries.forEach(q => {
            try {
                matchMedia(q).removeEventListener('change', handler)
            } catch (e) {
                matchMedia(q).removeListener(handler)
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queries]);

    return value;
};

const useMeasure = () => {
    const ref = useRef(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useLayoutEffect(() => {
        if (!ref.current) return;
        const ro = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ width, height });
        });
        ro.observe(ref.current);
        return () => ro.disconnect();
    }, []);

    return [ref, size];
};

const preloadImages = async (items) => {
    const results = {};
    await Promise.all(
        items.map(
            item =>
                new Promise(resolve => {
                    if (!item.img) {
                        resolve();
                        return;
                    }
                    const img = new Image();
                    img.src = item.img;
                    img.onload = () => {
                        results[item.id] = { width: img.naturalWidth, height: img.naturalHeight };
                        resolve();
                    };
                    img.onerror = () => resolve();
                })
        )
    );
    return results;
};

const Masonry = ({
    items,
    ease = 'power3.out',
    duration = 0.6,
    stagger = 0.05,
    animateFrom = 'bottom',
    scaleOnHover = true,
    hoverScale = 0.95,
    blurToFocus = true,
    colorShiftOnHover = false,
    renderItem
}) => {
    const columns = useMedia(
        ['(min-width:1500px)', '(min-width:1000px)', '(min-width:600px)', '(min-width:400px)'],
        [5, 4, 3, 2],
        1
    );

    const [containerRef, { width }] = useMeasure();
    const [dimensions, setDimensions] = useState({});
    const [imagesReady, setImagesReady] = useState(false);

    const getInitialPosition = item => {
        const containerRect = containerRef.current?.getBoundingClientRect();
        if (!containerRect) return { x: item.x, y: item.y };

        let direction = animateFrom;
        if (animateFrom === 'random') {
            const dirs = ['top', 'bottom', 'left', 'right'];
            direction = dirs[Math.floor(Math.random() * dirs.length)];
        }

        switch (direction) {
            case 'top':
                return { x: item.x, y: -200 };
            case 'bottom':
                return { x: item.x, y: window.innerHeight + 200 };
            case 'left':
                return { x: -200, y: item.y };
            case 'right':
                return { x: window.innerWidth + 200, y: item.y };
            case 'center':
                return {
                    x: containerRect.width / 2 - item.w / 2,
                    y: containerRect.height / 2 - item.h / 2
                };
            default:
                return { x: item.x, y: item.y + 100 };
        }
    };

    useEffect(() => {
        // Pass the whole items array to get IDs
        preloadImages(items).then((dims) => {
            setDimensions(dims);
            setImagesReady(true);
        });
    }, [items]);

    const grid = useMemo(() => {
        if (!width || !items.length) return [];

        const colHeights = new Array(columns).fill(0);
        const gap = 20;
        const totalGaps = (columns - 1) * gap;
        const columnWidth = (width - totalGaps) / columns;

        return items.map(child => {
            const col = colHeights.indexOf(Math.min(...colHeights));
            const x = col * (columnWidth + gap);

            // Calculate height based on real aspect ratio if available
            let height = 300; // Default fallback

            const realDims = dimensions[child.id];
            if (realDims && realDims.width && realDims.height) {
                // Aspect Ratio Calculation: (Natural Height / Natural Width) * Render Width
                height = (realDims.height / realDims.width) * columnWidth;
            } else if (child.height) {
                // Fallback: use provided height if image not yet loaded or failed
                // If provided height is raw number, use it. If relative, adapt. 
                // We assume raw for now as per previous logic
                height = child.height;
            }

            const y = colHeights[col];

            colHeights[col] += height + gap;
            return { ...child, x, y, w: columnWidth, h: height };
        });
    }, [columns, items, width, dimensions]);

    const hasMounted = useRef(false);
    // Calculate total container height
    const containerHeight = useMemo(() => {
        if (grid.length === 0) return 0;
        return Math.max(...grid.map(item => item.y + item.h));
    }, [grid]);


    useLayoutEffect(() => {
        // Wait for images to prevent layout shift or animation glitches
        // if (!imagesReady) return;

        grid.forEach((item, index) => {
            const selector = `[data-key="${item.id}"]`;
            const animProps = { x: item.x, y: item.y, width: item.w, height: item.h };

            if (!hasMounted.current) {
                const start = getInitialPosition(item);
                gsap.fromTo(
                    selector,
                    {
                        opacity: 0,
                        x: start.x,
                        y: start.y,
                        width: item.w,
                        height: item.h,
                        ...(blurToFocus && { filter: 'blur(10px)' })
                    },
                    {
                        opacity: 1,
                        ...animProps,
                        ...(blurToFocus && { filter: 'blur(0px)' }),
                        duration: 0.8,
                        ease: 'power3.out',
                        delay: index * stagger
                    }
                );
            } else {
                gsap.to(selector, {
                    ...animProps,
                    duration,
                    ease,
                    overwrite: 'auto'
                });
            }
        });

        if (grid.length > 0) hasMounted.current = true;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [grid, imagesReady, stagger, animateFrom, blurToFocus, duration, ease]);

    const handleMouseEnter = (id, element) => {
        if (scaleOnHover) {
            gsap.to(`[data-key="${id}"]`, {
                scale: hoverScale,
                duration: 0.3,
                ease: 'power2.out'
            });
        }
        if (colorShiftOnHover) {
            const overlay = element.querySelector('.color-overlay');
            if (overlay) gsap.to(overlay, { opacity: 0.3, duration: 0.3 });
        }
    };

    const handleMouseLeave = (id, element) => {
        if (scaleOnHover) {
            gsap.to(`[data-key="${id}"]`, {
                scale: 1,
                duration: 0.3,
                ease: 'power2.out'
            });
        }
        if (colorShiftOnHover) {
            const overlay = element.querySelector('.color-overlay');
            if (overlay) gsap.to(overlay, { opacity: 0, duration: 0.3 });
        }
    };

    return (
        <div ref={containerRef} className="relative w-full" style={{ height: containerHeight > 0 ? containerHeight : 'auto' }}>
            {grid.map(item => (
                <div
                    key={item.id}
                    data-key={item.id}
                    className="absolute box-content cursor-pointer"
                    style={{ willChange: 'transform, width, height, opacity', width: item.w, height: item.h }}
                    onClick={() => item.url && (window.location.href = item.url)}
                    onMouseEnter={e => handleMouseEnter(item.id, e.currentTarget)}
                    onMouseLeave={e => handleMouseLeave(item.id, e.currentTarget)}
                >
                    {renderItem ? renderItem(item) : (
                        <div
                            className="relative w-full h-full bg-cover bg-center rounded-[10px] shadow-[0px_10px_50px_-10px_rgba(0,0,0,0.2)] overflow-hidden"
                            style={{ backgroundImage: `url(${item.img})` }}
                        >
                            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                                <h3 className="text-white font-bold text-sm truncate">{item.title}</h3>
                            </div>
                            {colorShiftOnHover && (
                                <div className="color-overlay absolute inset-0 bg-gradient-to-tr from-cyan-500/50 to-sky-500/50 opacity-0 pointer-events-none transition-opacity" />
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default Masonry;

