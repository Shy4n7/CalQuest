import { useState, useRef, useEffect } from 'react';
import CosmicContainer from './shared/CosmicContainer';
import '../../styles/cosmic-effects.css';

const OrbitBuilder = () => {
    const canvasRef = useRef(null);
    const [mass, setMass] = useState(10);
    const [planets, setPlanets] = useState([null, null, null]);
    const planetsRef = useRef([null, null, null]);
    const particlesRef = useRef([]);
    const animationRef = useRef(null);
    const G = 1.5;

    useEffect(() => { planetsRef.current = planets; }, [planets]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.getBoundingClientRect().width;
        canvas.height = canvas.getBoundingClientRect().height;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const animate = () => {
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            const starRadius = 20 + mass;

            // Draw spacetime grid (copied from BlackHole2D)
            const eventHorizonRadius = starRadius;
            const gridSize = 40;

            // Draw horizontal grid lines (warped by gravity)
            for (let y = 0; y < canvas.height; y += gridSize) {
                ctx.beginPath();

                // Draw curved line from left to right
                for (let x = 0; x <= canvas.width; x += 3) {
                    const dx = x - centerX;
                    const dy = y - centerY;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    // Calculate gravitational warp
                    let warpY = 0;
                    let alpha = 0.15;

                    if (distance > eventHorizonRadius) {
                        // Pull towards center with inverse square
                        const warpStrength = (eventHorizonRadius * 60) / (distance * distance);
                        warpY = -dy * warpStrength;

                        // Fade out grid far from star, brighten near it
                        const distanceFromCenter = distance - eventHorizonRadius;
                        if (distanceFromCenter < 100) {
                            alpha = 0.3 - (distanceFromCenter / 100) * 0.15;
                        } else {
                            alpha = Math.max(0.05, 0.15 - (distanceFromCenter - 100) / 300);
                        }
                    } else {
                        // Inside star - completely invisible
                        alpha = 0;
                    }

                    const warpedY = y + warpY;

                    ctx.strokeStyle = `rgba(107, 141, 214, ${alpha})`;
                    ctx.lineWidth = 1;

                    if (x === 0) {
                        ctx.moveTo(x, warpedY);
                    } else {
                        ctx.lineTo(x, warpedY);
                    }
                }
                ctx.stroke();
            }

            // Draw vertical grid lines (warped by gravity)
            for (let x = 0; x < canvas.width; x += gridSize) {
                ctx.beginPath();

                // Draw curved line from top to bottom
                for (let y = 0; y <= canvas.height; y += 3) {
                    const dx = x - centerX;
                    const dy = y - centerY;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    // Calculate gravitational warp
                    let warpX = 0;
                    let alpha = 0.15;

                    if (distance > eventHorizonRadius) {
                        // Pull towards center
                        const warpStrength = (eventHorizonRadius * 60) / (distance * distance);
                        warpX = -dx * warpStrength;

                        // Fade out grid far from star, brighten near it
                        const distanceFromCenter = distance - eventHorizonRadius;
                        if (distanceFromCenter < 100) {
                            alpha = 0.3 - (distanceFromCenter / 100) * 0.15;
                        } else {
                            alpha = Math.max(0.05, 0.15 - (distanceFromCenter - 100) / 300);
                        }
                    } else {
                        // Inside star - completely invisible
                        alpha = 0;
                    }

                    const warpedX = x + warpX;

                    ctx.strokeStyle = `rgba(107, 141, 214, ${alpha})`;
                    ctx.lineWidth = 1;

                    if (y === 0) {
                        ctx.moveTo(warpedX, y);
                    } else {
                        ctx.lineTo(warpedX, y);
                    }
                }
                ctx.stroke();
            }

            // Star
            const grad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, starRadius);
            grad.addColorStop(0, '#FFD700');
            grad.addColorStop(0.5, '#FFA500');
            grad.addColorStop(1, '#FF6347');
            ctx.beginPath();
            ctx.arc(centerX, centerY, starRadius, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX, centerY, starRadius + 10, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
            ctx.fill();

            // Planets
            planetsRef.current.forEach((p, index) => {
                if (!p) return;
                const dx = centerX - p.x, dy = centerY - p.y, dist = Math.sqrt(dx * dx + dy * dy);

                // Destroy planet if it collides with the star
                if (dist <= starRadius) {
                    // Create explosion particles
                    const particleCount = 30;
                    for (let i = 0; i < particleCount; i++) {
                        const angle = (Math.PI * 2 * i) / particleCount;
                        const speed = 2 + Math.random() * 3;
                        particlesRef.current.push({
                            x: p.x,
                            y: p.y,
                            vx: Math.cos(angle) * speed,
                            vy: Math.sin(angle) * speed,
                            color: p.color,
                            life: 1.0,
                            size: 3 + Math.random() * 3
                        });
                    }
                    planetsRef.current[index] = null;
                    setPlanets([...planetsRef.current]);
                    return;
                }

                const f = G * mass * p.mass / (dist * dist), ang = Math.atan2(dy, dx);
                p.vx += Math.cos(ang) * f / p.mass;
                p.vy += Math.sin(ang) * f / p.mass;
                p.x += p.vx;
                p.y += p.vy;
                p.trail.push({ x: p.x, y: p.y });
                if (p.trail.length > 150) p.trail.shift();
                if (p.trail.length > 1) {
                    ctx.beginPath();
                    ctx.moveTo(p.trail[0].x, p.trail[0].y);
                    p.trail.forEach(t => ctx.lineTo(t.x, t.y));
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
                const pr = 8 + p.mass * 0.3;
                ctx.beginPath();
                ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.stroke();
            });

            // Update and render particles
            particlesRef.current = particlesRef.current.filter(particle => {
                // Update particle position
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.life -= 0.02;

                // Render particle if still alive
                if (particle.life > 0) {
                    ctx.beginPath();
                    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                    ctx.fillStyle = particle.color.replace(')', `, ${particle.life})`).replace('rgb', 'rgba');
                    ctx.fill();
                    return true;
                }
                return false;
            });

            animationRef.current = requestAnimationFrame(animate);
        };
        animate();
        return () => animationRef.current && cancelAnimationFrame(animationRef.current);
    }, [mass]);

    const addPlanet = (i, r, v, m) => {
        const c = canvasRef.current, cx = c.width / 2, cy = c.height / 2, a = i * 120 * Math.PI / 180;

        // Calculate proper orbital velocity for circular orbit: v = sqrt(G * M / r)
        const orbitalVelocity = Math.sqrt(G * mass / r);

        const p = {
            x: cx + Math.cos(a) * r,
            y: cy + Math.sin(a) * r,
            vx: orbitalVelocity * -Math.sin(a),
            vy: orbitalVelocity * Math.cos(a),
            color: ['#64B4FF', '#FF6464', '#64FFA0'][i],
            trail: [],
            radius: r,
            mass: m
        };
        planetsRef.current[i] = p;
        setPlanets([...planetsRef.current]);
    };

    const updateRadius = (i, r) => {
        if (!planetsRef.current[i]) return;
        const c = canvasRef.current, cx = c.width / 2, cy = c.height / 2, a = i * 120 * Math.PI / 180;

        // Recalculate orbital velocity for new radius
        const orbitalVelocity = Math.sqrt(G * mass / r);

        planetsRef.current[i].x = cx + Math.cos(a) * r;
        planetsRef.current[i].y = cy + Math.sin(a) * r;
        planetsRef.current[i].vx = orbitalVelocity * -Math.sin(a);
        planetsRef.current[i].vy = orbitalVelocity * Math.cos(a);
        planetsRef.current[i].radius = r;
        planetsRef.current[i].trail = [];
        setPlanets([...planetsRef.current]);
    };

    const updateMass = (i, m) => {
        if (!planetsRef.current[i]) return;
        planetsRef.current[i].mass = m;
        setPlanets([...planetsRef.current]);
    };

    return (
        <CosmicContainer title="Interactive Orbit Builder" description="Design custom planetary orbits and explore Kepler's laws" onReset={() => { planetsRef.current = [null, null, null]; setPlanets([null, null, null]); setMass(10); }}>
            <div className="relative mb-6">
                <canvas ref={canvasRef} className="w-full h-[600px] bg-background/50 rounded-xl" />
            </div>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">Central Star Mass</label>
                    <p className="text-sm text-textSecondary mb-3">{mass.toFixed(1)} solar masses</p>
                    <input type="range" min={5} max={50} value={mass} onChange={e => setMass(parseFloat(e.target.value))} className="cosmic-slider w-full" />
                </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
                {[0, 1, 2].map(i => (
                    <div key={i} className="cosmic-card">
                        <label className="block text-lg font-semibold mb-3">Planet {i + 1} ({['Blue', 'Red', 'Green'][i]})</label>
                        <button onClick={() => addPlanet(i, 150 + i * 30, 2.5 - i * 0.25, 5)} className="cosmic-button w-full mb-3">
                            {planets[i] ? `Reset Planet ${i + 1}` : `Add Planet ${i + 1}`}
                        </button>
                        {planets[i] && (
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-textSecondary mb-1">Orbital Radius: {planets[i].radius}px</p>
                                    <input type="range" min={100} max={250} value={planets[i].radius} onChange={e => updateRadius(i, parseFloat(e.target.value))} className="cosmic-slider w-full" />
                                </div>
                                <div>
                                    <p className="text-xs text-textSecondary mb-1">Planet Mass: {planets[i].mass} units</p>
                                    <input type="range" min={1} max={20} value={planets[i].mass} onChange={e => updateMass(i, parseFloat(e.target.value))} className="cosmic-slider w-full" />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </CosmicContainer>
    );
};

export default OrbitBuilder;
