import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import CosmicContainer from './shared/CosmicContainer';
import '../../styles/cosmic-effects.css';

const WaveSolver = ({ onNavigate }) => {
    const canvasRef = useRef(null);
    const [tension, setTension] = useState(50);
    const [density, setDensity] = useState(50);
    const [damping, setDamping] = useState(0.02);
    const [context, setContext] = useState('string');
    const [isPlucking, setIsPlucking] = useState(false);

    const waveRef = useRef([]);
    const velocityRef = useRef([]);
    const animationRef = useRef(null);
    const mouseDownRef = useRef(false);

    const contexts = {
        string: {
            name: 'Vibrating String',
            description: 'Classical wave on a string',
            color: '#00d4ff'
        },
        pulsar: {
            name: 'Pulsar Signal',
            description: 'Electromagnetic pulse from neutron star',
            color: '#ff00ff'
        },
        gravitational: {
            name: 'Gravitational Wave',
            description: 'Spacetime ripple from merging black holes',
            color: '#ffaa00'
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        const width = canvas.width = rect.width;
        const height = canvas.height = rect.height;

        const points = 200;
        const dx = width / points;

        // Initialize wave arrays
        if (waveRef.current.length === 0) {
            waveRef.current = new Array(points).fill(0);
            velocityRef.current = new Array(points).fill(0);
        }

        const drawWave = () => {
            ctx.clearRect(0, 0, width, height);

            // Background
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, width, height);

            // Draw grid
            ctx.strokeStyle = 'rgba(107, 141, 214, 0.1)';
            ctx.lineWidth = 1;
            for (let i = 0; i < width; i += 50) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, height);
                ctx.stroke();
            }
            for (let i = 0; i < height; i += 50) {
                ctx.beginPath();
                ctx.moveTo(0, i);
                ctx.lineTo(width, i);
                ctx.stroke();
            }

            // Center line
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.stroke();

            // Wave equation: ∂²y/∂t² = c² ∂²y/∂x²
            const c = Math.sqrt(tension / density); // Wave speed
            const dt = 0.1;

            // Update wave using finite difference method
            for (let i = 1; i < points - 1; i++) {
                const d2y_dx2 = (waveRef.current[i + 1] - 2 * waveRef.current[i] + waveRef.current[i - 1]) / (dx * dx);
                const acceleration = c * c * d2y_dx2;

                velocityRef.current[i] += acceleration * dt;
                velocityRef.current[i] *= (1 - damping); // Apply damping
                waveRef.current[i] += velocityRef.current[i] * dt;
            }

            // Boundary conditions (fixed ends)
            waveRef.current[0] = 0;
            waveRef.current[points - 1] = 0;

            // Draw wave with glow
            const currentContext = contexts[context];

            // Glow layer
            ctx.strokeStyle = currentContext.color + '40';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            for (let i = 0; i < points; i++) {
                const x = i * dx;
                const y = height / 2 - waveRef.current[i] * 100;
                ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Main wave
            ctx.strokeStyle = currentContext.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            for (let i = 0; i < points; i++) {
                const x = i * dx;
                const y = height / 2 - waveRef.current[i] * 100;
                ctx.lineTo(x, y);
            }
            ctx.stroke();

            // Draw particles along wave
            for (let i = 0; i < points; i += 5) {
                const x = i * dx;
                const y = height / 2 - waveRef.current[i] * 100;

                const gradient = ctx.createRadialGradient(x, y, 0, x, y, 4);
                gradient.addColorStop(0, currentContext.color);
                gradient.addColorStop(1, currentContext.color + '00');

                ctx.beginPath();
                ctx.arc(x, y, 4, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();
            }

            // Context-specific overlay
            if (context === 'pulsar') {
                // Draw pulsar beam
                const pulseX = (Date.now() / 20) % width;
                const pulseGradient = ctx.createLinearGradient(pulseX - 20, 0, pulseX + 20, 0);
                pulseGradient.addColorStop(0, 'rgba(255, 0, 255, 0)');
                pulseGradient.addColorStop(0.5, 'rgba(255, 0, 255, 0.3)');
                pulseGradient.addColorStop(1, 'rgba(255, 0, 255, 0)');
                ctx.fillStyle = pulseGradient;
                ctx.fillRect(pulseX - 20, 0, 40, height);
            } else if (context === 'gravitational') {
                // Draw spacetime grid distortion
                ctx.save();
                ctx.globalAlpha = 0.2;
                for (let i = 0; i < points; i += 10) {
                    const x = i * dx;
                    const distortion = waveRef.current[i] * 50;
                    ctx.strokeStyle = '#ffaa00';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x + distortion, height);
                    ctx.stroke();
                }
                ctx.restore();
            }

            // Info overlay
            ctx.fillStyle = 'rgba(0, 212, 255, 0.9)';
            ctx.font = 'bold 14px Inter';
            ctx.textAlign = 'left';
            ctx.fillText(currentContext.name, 20, 30);
            ctx.font = '12px Inter';
            ctx.fillText(currentContext.description, 20, 50);
            ctx.fillText(`Wave Speed: ${c.toFixed(1)} units/s`, 20, 70);
            ctx.fillText(`Frequency: ${(c / (2 * width / points)).toFixed(2)} Hz`, 20, 90);
        };

        const animate = () => {
            drawWave();
            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [tension, density, damping, context]);

    const handleCanvasInteraction = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const points = waveRef.current.length;
        const index = Math.floor((x / rect.width) * points);

        if (index >= 0 && index < points) {
            const amplitude = (rect.height / 2 - y) / 100;
            waveRef.current[index] = amplitude;
            setIsPlucking(true);
            setTimeout(() => setIsPlucking(false), 100);
        }
    };

    const handleMouseDown = (e) => {
        mouseDownRef.current = true;
        handleCanvasInteraction(e);
    };

    const handleMouseMove = (e) => {
        if (mouseDownRef.current) {
            handleCanvasInteraction(e);
        }
    };

    const handleMouseUp = () => {
        mouseDownRef.current = false;
    };

    const handleReset = () => {
        waveRef.current = new Array(200).fill(0);
        velocityRef.current = new Array(200).fill(0);
        setTension(50);
        setDensity(50);
        setDamping(0.02);
        setContext('string');
    };

    return (
        <CosmicContainer
            title="Wave Equation Solver"
            description="Interactive wave propagation with real-time PDE solving"
            onReset={handleReset}
        >
            {/* Canvas */}
            <div className="relative mb-6">
                <canvas
                    ref={canvasRef}
                    className="w-full h-[400px] bg-background/50 rounded-xl cosmic-glow cursor-crosshair"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                />
                {isPlucking && (
                    <div className="absolute top-4 right-4 cosmic-card text-sm text-accent animate-pulse">
                        🎵 Plucking string...
                    </div>
                )}
                <div className="absolute bottom-4 left-4 cosmic-card text-xs text-textSecondary">
                    💡 Click and drag to pluck the wave
                </div>
            </div>

            {/* Controls */}
            <div className="grid md:grid-cols-4 gap-4 mb-6">
                {/* Context */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Context
                    </label>
                    <select
                        value={context}
                        onChange={(e) => setContext(e.target.value)}
                        className="w-full bg-surface border-2 border-gray-700 rounded-lg p-3 text-textPrimary focus:border-primary outline-none"
                    >
                        {Object.entries(contexts).map(([key, ctx]) => (
                            <option key={key} value={key}>
                                {ctx.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Tension */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Tension
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {tension}%
                    </p>
                    <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={tension}
                        onChange={(e) => setTension(parseInt(e.target.value))}
                        className="cosmic-slider"
                    />
                </div>

                {/* Density */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Density
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {density}%
                    </p>
                    <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={density}
                        onChange={(e) => setDensity(parseInt(e.target.value))}
                        className="cosmic-slider"
                    />
                </div>

                {/* Damping */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Damping
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {(damping * 100).toFixed(1)}%
                    </p>
                    <input
                        type="range"
                        min={0}
                        max={0.1}
                        step={0.005}
                        value={damping}
                        onChange={(e) => setDamping(parseFloat(e.target.value))}
                        className="cosmic-slider"
                    />
                </div>
            </div>

            {/* Wave Equation */}
            <div className="cosmic-card">
                <h3 className="text-lg font-semibold mb-3 text-primary">
                    Wave Equation
                </h3>
                <div className="text-center text-2xl font-mono text-textPrimary mb-2">
                    ∂²y/∂t² = c² ∂²y/∂x²
                </div>
                <div className="text-sm text-textSecondary text-center">
                    where c = √(tension/density) is the wave speed
                </div>
            </div>
        </CosmicContainer>
    );
};

export default WaveSolver;
