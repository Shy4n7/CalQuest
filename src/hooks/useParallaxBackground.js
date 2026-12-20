import { useEffect, useRef } from 'react';

/**
 * Custom hook for night sky parallax background
 * Creates multiple star layers that drift at different speeds on scroll
 */
const useParallaxBackground = (canvasRef, options = {}) => {
    const {
        starCount = 200,
        layers = 3,
        minSpeed = 0.1,
        maxSpeed = 0.3,
        starColors = ['#ffffff', '#e8e6f0', '#6B8DD6', '#E8A87C']
    } = options;

    const starsRef = useRef([]);
    const scrollYRef = useRef(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width = window.innerWidth;
        const height = canvas.height = window.innerHeight;

        // Initialize stars
        if (starsRef.current.length === 0) {
            for (let i = 0; i < starCount; i++) {
                const layer = Math.floor(Math.random() * layers);
                starsRef.current.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    size: Math.random() * 2 + 0.5,
                    speed: minSpeed + (layer / layers) * (maxSpeed - minSpeed),
                    layer,
                    color: starColors[Math.floor(Math.random() * starColors.length)],
                    twinkle: Math.random() * Math.PI * 2,
                    twinkleSpeed: Math.random() * 0.02 + 0.01
                });
            }
        }

        // Handle scroll
        const handleScroll = () => {
            scrollYRef.current = window.scrollY;
        };

        // Animation loop
        const animate = () => {
            ctx.fillStyle = 'rgba(10, 10, 26, 0.1)';
            ctx.fillRect(0, 0, width, height);

            starsRef.current.forEach(star => {
                // Update twinkle
                star.twinkle += star.twinkleSpeed;
                const brightness = 0.5 + Math.sin(star.twinkle) * 0.5;

                // Calculate parallax position
                const offsetY = scrollYRef.current * star.speed;
                let y = (star.y + offsetY) % height;
                if (y < 0) y += height;

                // Draw star
                ctx.fillStyle = star.color;
                ctx.globalAlpha = brightness;
                ctx.beginPath();
                ctx.arc(star.x, y, star.size, 0, Math.PI * 2);
                ctx.fill();
            });

            ctx.globalAlpha = 1;
            requestAnimationFrame(animate);
        };

        window.addEventListener('scroll', handleScroll);
        const animationId = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            cancelAnimationFrame(animationId);
        };
    }, [canvasRef, starCount, layers, minSpeed, maxSpeed]);

    return starsRef.current;
};

export default useParallaxBackground;
