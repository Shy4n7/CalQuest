import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '../icons';
import GravityLensing from './GravityLensing';

const BlackHole2D = ({ onNavigate }) => {
    const canvasRef = useRef(null);
    const [mass, setMass] = useState(10); // Solar masses
    const [accretionRate, setAccretionRate] = useState(0.5);
    const [isAnimating, setIsAnimating] = useState(true);
    const [showGrid, setShowGrid] = useState(true);
    const [showLabels, setShowLabels] = useState(true);
    const [viewMode, setViewMode] = useState('standard'); // standard, xray, infrared
    const [selectedInfo, setSelectedInfo] = useState('overview');
    const animationRef = useRef(null);
    const rotationRef = useRef(0);
    const particlesRef = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.offsetWidth * 2;
        const height = canvas.height = canvas.offsetHeight * 2;
        ctx.scale(2, 2);

        const centerX = width / 4;
        const centerY = height / 4;

        // Generate accretion disk particles
        if (particlesRef.current.length === 0) {
            for (let i = 0; i < 200; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = 40 + Math.random() * 120;
                particlesRef.current.push({
                    angle,
                    radius,
                    speed: 0.02 / (radius / 40),
                    size: Math.random() * 2 + 1,
                    brightness: Math.random()
                });
            }
        }

        const drawBlackHole = () => {
            ctx.clearRect(0, 0, width / 2, height / 2);

            // Draw space background with stars
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, width / 2, height / 2);

            // Draw distant stars
            for (let i = 0; i < 50; i++) {
                const x = (i * 137) % (width / 2);
                const y = (i * 211) % (height / 2);
                const brightness = Math.sin(Date.now() * 0.001 + i) * 0.5 + 0.5;
                ctx.fillStyle = `rgba(255, 255, 255, ${brightness * 0.5})`;
                ctx.fillRect(x, y, 1, 1);
            }

            // Draw spacetime grid if enabled (underneath, subtle)
            if (showGrid) {
                const gridEventHorizonRadius = mass * 2;
                const gridSize = 40;

                // Draw horizontal grid lines (warped by gravity)
                for (let y = 0; y < height / 2; y += gridSize) {
                    ctx.beginPath();

                    // Draw curved line from left to right
                    for (let x = 0; x <= width / 2; x += 3) {
                        const dx = x - centerX;
                        const dy = y - centerY;
                        const distance = Math.sqrt(dx * dx + dy * dy);

                        // Calculate gravitational warp
                        let warpY = 0;
                        let alpha = 0.15;

                        if (distance > gridEventHorizonRadius) {
                            // Pull towards center with inverse square
                            const warpStrength = (gridEventHorizonRadius * 60) / (distance * distance);
                            warpY = -dy * warpStrength;

                            // Fade out grid far from black hole, brighten near it
                            const distanceFromCenter = distance - gridEventHorizonRadius;
                            if (distanceFromCenter < 100) {
                                alpha = 0.3 - (distanceFromCenter / 100) * 0.15;
                            } else {
                                alpha = Math.max(0.05, 0.15 - (distanceFromCenter - 100) / 300);
                            }
                        } else {
                            // Inside event horizon - completely invisible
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
                for (let x = 0; x < width / 2; x += gridSize) {
                    ctx.beginPath();

                    // Draw curved line from top to bottom
                    for (let y = 0; y <= height / 2; y += 3) {
                        const dx = x - centerX;
                        const dy = y - centerY;
                        const distance = Math.sqrt(dx * dx + dy * dy);

                        // Calculate gravitational warp
                        let warpX = 0;
                        let alpha = 0.15;

                        if (distance > gridEventHorizonRadius) {
                            // Pull towards center
                            const warpStrength = (gridEventHorizonRadius * 60) / (distance * distance);
                            warpX = -dx * warpStrength;

                            // Fade out grid far from black hole, brighten near it
                            const distanceFromCenter = distance - gridEventHorizonRadius;
                            if (distanceFromCenter < 100) {
                                alpha = 0.3 - (distanceFromCenter / 100) * 0.15;
                            } else {
                                alpha = Math.max(0.05, 0.15 - (distanceFromCenter - 100) / 300);
                            }
                        } else {
                            // Inside event horizon - completely invisible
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
            }

            // Draw gravitational lensing effect
            const lensGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 150);
            lensGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
            lensGradient.addColorStop(0.3, 'rgba(107, 141, 214, 0.1)');
            lensGradient.addColorStop(0.6, 'rgba(107, 141, 214, 0.2)');
            lensGradient.addColorStop(1, 'rgba(107, 141, 214, 0)');
            ctx.fillStyle = lensGradient;
            ctx.fillRect(0, 0, width / 2, height / 2);

            // REALISTIC BLACK HOLE WITH ACCRETION DISK
            const eventHorizonRadius = mass * 2;
            const diskInnerRadius = eventHorizonRadius * 1.5;
            const diskOuterRadius = eventHorizonRadius * 4;

            // Draw accretion disk (back part first)
            for (let r = diskOuterRadius; r > diskInnerRadius; r -= 2) {
                const progress = (r - diskInnerRadius) / (diskOuterRadius - diskInnerRadius);

                // Color gradient based on view mode
                let color;
                if (viewMode === 'xray') {
                    // X-ray view - blue to white
                    if (progress > 0.7) {
                        color = `rgba(100, 150, 255, ${0.6 * (1 - progress)})`;
                    } else if (progress > 0.4) {
                        color = `rgba(150, 200, 255, ${0.8})`;
                    } else {
                        color = `rgba(200, 230, 255, ${0.9})`;
                    }
                } else if (viewMode === 'infrared') {
                    // Infrared view - red to yellow
                    if (progress > 0.7) {
                        color = `rgba(255, 50, 0, ${0.6 * (1 - progress)})`;
                    } else if (progress > 0.4) {
                        color = `rgba(255, 150, 0, ${0.8})`;
                    } else {
                        color = `rgba(255, 200, 50, ${0.9})`;
                    }
                } else {
                    // Standard view - orange to yellow-white (iconic look)
                    if (progress > 0.7) {
                        color = `rgba(255, 140, 60, ${0.7 * (1 - progress) * accretionRate})`;
                    } else if (progress > 0.4) {
                        color = `rgba(255, 180, 80, ${0.85 * accretionRate})`;
                    } else {
                        color = `rgba(255, 220, 150, ${0.95 * accretionRate})`;
                    }
                }

                ctx.strokeStyle = color;
                ctx.lineWidth = 3;

                // Draw ellipse for 3D effect (back half)
                ctx.beginPath();
                ctx.ellipse(centerX, centerY, r, r * 0.3, 0, Math.PI, Math.PI * 2);
                ctx.stroke();
            }

            // Draw event horizon (pure black circle)
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(centerX, centerY, eventHorizonRadius, 0, Math.PI * 2);
            ctx.fill();

            // Inner shadow/edge of event horizon
            const horizonEdgeGradient = ctx.createRadialGradient(
                centerX, centerY, eventHorizonRadius * 0.8,
                centerX, centerY, eventHorizonRadius
            );
            horizonEdgeGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
            horizonEdgeGradient.addColorStop(1, 'rgba(50, 30, 0, 0.6)');
            ctx.fillStyle = horizonEdgeGradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY, eventHorizonRadius, 0, Math.PI * 2);
            ctx.fill();

            // Draw accretion disk (front part)
            for (let r = diskOuterRadius; r > diskInnerRadius; r -= 2) {
                const progress = (r - diskInnerRadius) / (diskOuterRadius - diskInnerRadius);

                let color;
                if (viewMode === 'xray') {
                    if (progress > 0.7) {
                        color = `rgba(100, 150, 255, ${0.6 * (1 - progress)})`;
                    } else if (progress > 0.4) {
                        color = `rgba(150, 200, 255, ${0.8})`;
                    } else {
                        color = `rgba(200, 230, 255, ${0.9})`;
                    }
                } else if (viewMode === 'infrared') {
                    if (progress > 0.7) {
                        color = `rgba(255, 50, 0, ${0.6 * (1 - progress)})`;
                    } else if (progress > 0.4) {
                        color = `rgba(255, 150, 0, ${0.8})`;
                    } else {
                        color = `rgba(255, 200, 50, ${0.9})`;
                    }
                } else {
                    if (progress > 0.7) {
                        color = `rgba(255, 140, 60, ${0.7 * (1 - progress) * accretionRate})`;
                    } else if (progress > 0.4) {
                        color = `rgba(255, 180, 80, ${0.85 * accretionRate})`;
                    } else {
                        color = `rgba(255, 220, 150, ${0.95 * accretionRate})`;
                    }
                }

                ctx.strokeStyle = color;
                ctx.lineWidth = 3;

                // Draw front half of ellipse
                ctx.beginPath();
                ctx.ellipse(centerX, centerY, r, r * 0.3, 0, 0, Math.PI);
                ctx.stroke();
            }

            // Bright glow around accretion disk
            const glowGradient = ctx.createRadialGradient(
                centerX, centerY, diskInnerRadius,
                centerX, centerY, diskOuterRadius * 1.3
            );
            if (viewMode === 'xray') {
                glowGradient.addColorStop(0, 'rgba(150, 200, 255, 0.3)');
                glowGradient.addColorStop(0.5, 'rgba(100, 150, 255, 0.1)');
            } else if (viewMode === 'infrared') {
                glowGradient.addColorStop(0, 'rgba(255, 150, 0, 0.3)');
                glowGradient.addColorStop(0.5, 'rgba(255, 100, 0, 0.1)');
            } else {
                glowGradient.addColorStop(0, `rgba(255, 200, 100, ${0.3 * accretionRate})`);
                glowGradient.addColorStop(0.5, `rgba(255, 150, 60, ${0.15 * accretionRate})`);
            }
            glowGradient.addColorStop(1, 'transparent');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(centerX, centerY, diskOuterRadius * 1.3, 0, Math.PI * 2);
            ctx.fill();

            // Draw photon sphere
            const photonSphereRadius = eventHorizonRadius * 1.5;
            ctx.beginPath();
            ctx.arc(centerX, centerY, photonSphereRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 200, 0, 0.3)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw ISCO (Innermost Stable Circular Orbit)
            const iscoRadius = eventHorizonRadius * 3;
            ctx.beginPath();
            ctx.arc(centerX, centerY, iscoRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(232, 168, 124, 0.3)';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw Hawking radiation particles
            if (isAnimating) {
                rotationRef.current += 0.01;
                for (let i = 0; i < 8; i++) {
                    const angle = rotationRef.current + (i * Math.PI * 2) / 8;
                    const radius = eventHorizonRadius + 5 + Math.sin(rotationRef.current * 2 + i) * 3;
                    const x = centerX + Math.cos(angle) * radius;
                    const y = centerY + Math.sin(angle) * radius;

                    ctx.beginPath();
                    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(232, 168, 124, ${0.6 + Math.sin(rotationRef.current * 3 + i) * 0.4})`;
                    ctx.fill();
                }
            }

            // Draw info labels if enabled
            if (showLabels) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.font = '12px Inter';
                ctx.fillText('Event Horizon', centerX + eventHorizonRadius + 10, centerY);
                ctx.fillText('Photon Sphere', centerX + photonSphereRadius + 10, centerY + 20);
                ctx.fillText('ISCO', centerX + iscoRadius + 10, centerY + 40);
                ctx.fillText('Accretion Disk', centerX + diskOuterRadius + 10, centerY - 30);
            }
        };

        const animate = () => {
            drawBlackHole();
            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [mass, accretionRate, isAnimating, showGrid, showLabels, viewMode]);

    // Physics calculations
    const c = 3e8; // Speed of light
    const G = 6.674e-11; // Gravitational constant
    const M = mass * 1.989e30; // Mass in kg
    const schwarzschildRadius = (2 * G * M) / (c ** 2);
    const eventHorizonCircumference = 2 * Math.PI * schwarzschildRadius;
    const photonSphereRadius = 1.5 * schwarzschildRadius;
    const iscoRadius = 3 * schwarzschildRadius;

    // Time dilation at different radii (compared to infinity)
    const timeDilationAtPhotonSphere = Math.sqrt(1 - schwarzschildRadius / photonSphereRadius);
    const timeDilationAtISCO = Math.sqrt(1 - schwarzschildRadius / iscoRadius);

    // Gravitational redshift
    const redshiftAtPhotonSphere = 1 / timeDilationAtPhotonSphere - 1;
    const redshiftAtISCO = 1 / timeDilationAtISCO - 1;

    // Tidal forces (simplified)
    const tidalForceAtISCO = (2 * G * M) / (iscoRadius ** 3);

    const infoContent = {
        overview: {
            title: "Black Hole Physics",
            content: "Black holes are regions of spacetime where gravity is so strong that nothing, not even light, can escape. They form from collapsed massive stars and are characterized by their event horizon - the point of no return."
        },
        eventHorizon: {
            title: "Event Horizon",
            content: `The event horizon is at ${(schwarzschildRadius / 1000).toFixed(2)} km for this ${mass} solar mass black hole. Once anything crosses this boundary, it cannot escape, even traveling at the speed of light.`
        },
        accretion: {
            title: "Accretion Disk",
            content: "Matter spiraling into the black hole forms an accretion disk, heating up to millions of degrees due to friction and compression. The inner regions (white/yellow) are hotter than the outer regions (orange/red)."
        },
        timeDilation: {
            title: "Time Dilation",
            content: `Time slows down near the black hole. At the photon sphere, time runs ${(timeDilationAtPhotonSphere * 100).toFixed(1)}% as fast as far away. At the ISCO, it's ${(timeDilationAtISCO * 100).toFixed(1)}% as fast.`
        },
        hawking: {
            title: "Hawking Radiation",
            content: "Quantum effects at the event horizon cause black holes to emit radiation and slowly evaporate. Smaller black holes evaporate faster. This process is extremely slow for stellar-mass black holes."
        },
        lensing: {
            title: "Gravitational Lensing",
            content: "The black hole's gravity bends light from background stars, creating distorted images. This effect is visible as the blue glow around the black hole in the simulation."
        }
    };

    return (
        <motion.div
            className="max-w-7xl mx-auto space-y-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            {/* Header */}
            <div className="text-center mb-6">
                <h1 className="text-3xl md:text-4xl font-heading font-bold text-gradient mb-2">
                    Black Hole Explorer
                </h1>
                <p className="text-textSecondary">
                    Interactive visualization of black hole physics and general relativity
                </p>
            </div>

            {/* Canvas */}
            <div className="bg-surface/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-700">
                <div className="relative">
                    <canvas
                        ref={canvasRef}
                        className="w-full h-[600px] bg-black rounded-xl"
                    />

                    {/* Controls Overlay */}
                    <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-sm rounded-lg p-3 border border-gray-700 space-y-2">
                        <button
                            onClick={() => setIsAnimating(!isAnimating)}
                            className="text-sm text-textSecondary hover:text-textPrimary transition-colors block w-full text-left"
                        >
                            {isAnimating ? '⏸ Pause' : '▶ Play'}
                        </button>
                        <button
                            onClick={() => setShowGrid(!showGrid)}
                            className="text-sm text-textSecondary hover:text-textPrimary transition-colors block w-full text-left"
                        >
                            {showGrid ? '◼ Hide Grid' : '◻ Show Grid'}
                        </button>
                        <button
                            onClick={() => setShowLabels(!showLabels)}
                            className="text-sm text-textSecondary hover:text-textPrimary transition-colors block w-full text-left"
                        >
                            {showLabels ? '🏷 Hide Labels' : '🏷 Show Labels'}
                        </button>
                    </div>

                    {/* Legend */}
                    <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg p-4 border border-gray-700 text-xs space-y-2">
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-black rounded-full border border-primary"></div>
                            <span className="text-textSecondary">Event Horizon</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-1 border-t-2 border-dashed border-primary"></div>
                            <span className="text-textSecondary">Photon Sphere</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-1 border-t-2 border-dashed border-accent"></div>
                            <span className="text-textSecondary">ISCO</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-gradient-to-r from-red-500 to-yellow-500 rounded-full"></div>
                            <span className="text-textSecondary">Accretion Disk</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-3 h-3 bg-accent rounded-full"></div>
                            <span className="text-textSecondary">Hawking Radiation</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* View Mode & Controls */}
            <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-surface/80 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
                    <label className="block text-lg font-semibold mb-3">
                        View Mode
                    </label>
                    <div className="space-y-2">
                        {['standard', 'xray', 'infrared'].map(mode => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                className={`w-full px-4 py-2 rounded-lg transition-all ${viewMode === mode
                                    ? 'bg-primary text-white'
                                    : 'bg-surface/50 text-textSecondary hover:bg-surface'
                                    }`}
                            >
                                {mode === 'standard' && '👁 Standard'}
                                {mode === 'xray' && '⚡ X-Ray'}
                                {mode === 'infrared' && '🔥 Infrared'}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-surface/80 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
                    <label className="block text-lg font-semibold mb-3">
                        Black Hole Mass: {mass.toFixed(1)} M☉
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {mass < 5 ? 'Stellar black hole' : mass < 50 ? 'Intermediate mass' : mass < 1000 ? 'Supermassive' : 'Ultra-massive'}
                    </p>
                    <input
                        type="range"
                        min={3}
                        max={100}
                        step={0.5}
                        value={mass}
                        onChange={(e) => setMass(parseFloat(e.target.value))}
                        className="w-full slider"
                    />
                    <div className="flex justify-between text-xs text-textSecondary mt-2">
                        <span>3 M☉</span>
                        <span>Sun: 1 M☉</span>
                        <span>100 M☉</span>
                    </div>
                </div>

                <div className="bg-surface/80 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
                    <label className="block text-lg font-semibold mb-3">
                        Accretion Rate: {(accretionRate * 100).toFixed(0)}%
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {accretionRate < 0.3 ? 'Dormant' : accretionRate < 0.7 ? 'Active' : 'Quasar-like'}
                    </p>
                    <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={accretionRate}
                        onChange={(e) => setAccretionRate(parseFloat(e.target.value))}
                        className="w-full slider"
                    />
                    <div className="flex justify-between text-xs text-textSecondary mt-2">
                        <span>Low</span>
                        <span>Medium</span>
                        <span>High</span>
                    </div>
                </div>
            </div>

            {/* Physics Calculations */}
            <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl p-6 border border-primary/30">
                    <div className="text-sm text-textSecondary mb-1">Schwarzschild Radius</div>
                    <div className="text-2xl font-bold text-primary mb-2">
                        {(schwarzschildRadius / 1000).toFixed(2)} km
                    </div>
                    <div className="text-xs text-textSecondary">Event horizon size</div>
                </div>

                <div className="bg-gradient-to-br from-secondary/20 to-secondary/5 rounded-xl p-6 border border-secondary/30">
                    <div className="text-sm text-textSecondary mb-1">Time Dilation @ ISCO</div>
                    <div className="text-2xl font-bold text-secondary mb-2">
                        {(timeDilationAtISCO * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs text-textSecondary">of normal time</div>
                </div>

                <div className="bg-gradient-to-br from-accent/20 to-accent/5 rounded-xl p-6 border border-accent/30">
                    <div className="text-sm text-textSecondary mb-1">Gravitational Redshift</div>
                    <div className="text-2xl font-bold text-accent mb-2">
                        z = {redshiftAtISCO.toFixed(3)}
                    </div>
                    <div className="text-xs text-textSecondary">at ISCO</div>
                </div>

                <div className="bg-gradient-to-br from-success/20 to-success/5 rounded-xl p-6 border border-success/30">
                    <div className="text-sm text-textSecondary mb-1">Luminosity</div>
                    <div className="text-2xl font-bold text-success mb-2">
                        {(mass * accretionRate * 100).toFixed(1)}
                    </div>
                    <div className="text-xs text-textSecondary">relative units</div>
                </div>
            </div>

            {/* Educational Info Tabs */}
            <div className="bg-surface/80 backdrop-blur-xl rounded-xl p-6 border border-gray-700">
                <div className="flex flex-wrap gap-2 mb-4">
                    {Object.keys(infoContent).map(key => (
                        <button
                            key={key}
                            onClick={() => setSelectedInfo(key)}
                            className={`px-4 py-2 rounded-lg transition-all text-sm ${selectedInfo === key
                                ? 'bg-primary text-white'
                                : 'bg-surface/50 text-textSecondary hover:bg-surface'
                                }`}
                        >
                            {infoContent[key].title}
                        </button>
                    ))}
                </div>
                <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-6 border border-primary/20">
                    <div className="flex items-start gap-4">
                        <Icon name="lightbulb" size={32} color="#E8A87C" className="flex-shrink-0" />
                        <div>
                            <h3 className="text-lg font-semibold text-textPrimary mb-2">
                                💡 {infoContent[selectedInfo].title}
                            </h3>
                            <p className="text-sm text-textSecondary">
                                {infoContent[selectedInfo].content}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Gravity Lensing Section */}
            <div className="bg-surface/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-700">
                <h2 className="text-2xl font-heading font-bold text-gradient mb-4">
                    Gravitational Lensing Simulator
                </h2>
                <GravityLensing />
            </div>
        </motion.div>
    );
};

export default BlackHole2D;
