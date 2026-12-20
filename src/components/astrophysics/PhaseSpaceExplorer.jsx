import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import CosmicContainer from './shared/CosmicContainer';
import '../../styles/cosmic-effects.css';

const PhaseSpaceExplorer = ({ onNavigate }) => {
    const canvasRef = useRef(null);
    const [temperature, setTemperature] = useState(1000); // Kelvin
    const [particleCount, setParticleCount] = useState(500);
    const [distribution, setDistribution] = useState('maxwell-boltzmann');
    const [particles, setParticles] = useState([]);
    const animationRef = useRef(null);
    const particlesRef = useRef([]);

    const k_B = 1.380649e-23; // Boltzmann constant
    const m = 1.67e-27; // Proton mass (kg)

    useEffect(() => {
        // Generate particles with Maxwell-Boltzmann distribution
        const newParticles = [];
        const v_prob = Math.sqrt((2 * k_B * temperature) / m); // Most probable velocity

        for (let i = 0; i < particleCount; i++) {
            let vx, vy;

            if (distribution === 'maxwell-boltzmann') {
                // Box-Muller transform for Gaussian distribution
                const u1 = Math.random();
                const u2 = Math.random();
                const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
                const z1 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);

                vx = z0 * v_prob / 1000; // Scale for visualization
                vy = z1 * v_prob / 1000;
            } else {
                // Uniform distribution for comparison
                vx = (Math.random() - 0.5) * v_prob / 500;
                vy = (Math.random() - 0.5) * v_prob / 500;
            }

            const speed = Math.sqrt(vx * vx + vy * vy);
            const energy = 0.5 * m * (speed * 1000) ** 2; // Kinetic energy

            newParticles.push({
                x: (Math.random() - 0.5) * 400,
                y: (Math.random() - 0.5) * 400,
                vx,
                vy,
                speed,
                energy,
                phase: Math.random() * Math.PI * 2
            });
        }

        particlesRef.current = newParticles;
        setParticles(newParticles);
    }, [temperature, particleCount, distribution]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        const width = canvas.width = rect.width;
        const height = canvas.height = rect.height;

        const centerX = width / 2;
        const centerY = height / 2;

        const drawPhaseSpace = () => {
            ctx.clearRect(0, 0, width, height);

            // Background
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, width, height);

            // Draw axes
            ctx.strokeStyle = 'rgba(107, 141, 214, 0.3)';
            ctx.lineWidth = 2;

            // X-axis (position)
            ctx.beginPath();
            ctx.moveTo(50, centerY);
            ctx.lineTo(width - 50, centerY);
            ctx.stroke();

            // Y-axis (velocity)
            ctx.beginPath();
            ctx.moveTo(centerX, 50);
            ctx.lineTo(centerX, height - 50);
            ctx.stroke();

            // Labels
            ctx.fillStyle = '#6B8DD6';
            ctx.font = 'bold 14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('Position', width - 30, centerY + 20);
            ctx.save();
            ctx.translate(30, 60);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText('Velocity', 0, 0);
            ctx.restore();

            // Draw particles
            particlesRef.current.forEach((particle, i) => {
                // Update phase for animation
                particle.phase += 0.02;

                // Map to canvas coordinates
                const x = centerX + particle.x;
                const y = centerY - particle.vy * 50000; // Scale velocity for visibility

                // Color by speed (energy)
                const speedNorm = Math.min(particle.speed / (Math.sqrt((2 * k_B * temperature) / m) / 1000), 1);
                const hue = 240 - speedNorm * 120; // Blue to red
                const alpha = 0.6 + Math.sin(particle.phase) * 0.2;

                // Draw particle with glow
                const gradient = ctx.createRadialGradient(x, y, 0, x, y, 6);
                gradient.addColorStop(0, `hsla(${hue}, 100%, 60%, ${alpha})`);
                gradient.addColorStop(0.5, `hsla(${hue}, 100%, 50%, ${alpha * 0.5})`);
                gradient.addColorStop(1, `hsla(${hue}, 100%, 40%, 0)`);

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Core
                ctx.beginPath();
                ctx.arc(x, y, 2, 0, Math.PI * 2);
                ctx.fillStyle = `hsl(${hue}, 100%, 70%)`;
                ctx.fill();
            });

            // Draw velocity distribution histogram (side panel)
            const histWidth = 150;
            const histHeight = height - 100;
            const histX = width - histWidth - 20;
            const histY = 50;

            ctx.fillStyle = 'rgba(20, 20, 40, 0.8)';
            ctx.fillRect(histX, histY, histWidth, histHeight);
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
            ctx.lineWidth = 2;
            ctx.strokeRect(histX, histY, histWidth, histHeight);

            // Calculate histogram
            const bins = 20;
            const histogram = new Array(bins).fill(0);
            const maxSpeed = Math.sqrt((4 * k_B * temperature) / m) / 1000;

            particlesRef.current.forEach(p => {
                const bin = Math.floor((p.speed / maxSpeed) * bins);
                if (bin >= 0 && bin < bins) histogram[bin]++;
            });

            const maxCount = Math.max(...histogram);
            ctx.fillStyle = '#00d4ff';
            histogram.forEach((count, i) => {
                const barHeight = (count / maxCount) * (histHeight - 20);
                const barY = histY + histHeight - 10 - barHeight;
                const barX = histX + 10 + (i / bins) * (histWidth - 20);
                const barWidth = (histWidth - 20) / bins - 2;

                ctx.fillRect(barX, barY, barWidth, barHeight);
            });

            // Histogram label
            ctx.fillStyle = '#00d4ff';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('Velocity Distribution', histX + histWidth / 2, histY - 10);
        };

        const animate = () => {
            drawPhaseSpace();
            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [particles, temperature]);

    const calculateStats = () => {
        if (particlesRef.current.length === 0) return { avg: 0, rms: 0, mostProb: 0 };

        const speeds = particlesRef.current.map(p => p.speed);
        const avg = speeds.reduce((a, b) => a + b, 0) / speeds.length;
        const rms = Math.sqrt(speeds.reduce((a, b) => a + b * b, 0) / speeds.length);
        const mostProb = Math.sqrt((2 * k_B * temperature) / m) / 1000;

        return { avg, rms, mostProb };
    };

    const stats = calculateStats();

    const handleReset = () => {
        setTemperature(1000);
        setParticleCount(500);
        setDistribution('maxwell-boltzmann');
    };

    return (
        <CosmicContainer
            title="Phase Space Explorer"
            description="Visualize particle distributions in phase space"
            onReset={handleReset}
        >
            {/* Canvas */}
            <div className="relative mb-6">
                <canvas
                    ref={canvasRef}
                    className="w-full h-[600px] bg-background/50 rounded-xl cosmic-glow"
                />
            </div>

            {/* Controls */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
                {/* Temperature */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Temperature
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {temperature.toLocaleString()} K
                    </p>
                    <input
                        type="range"
                        min={100}
                        max={10000}
                        step={100}
                        value={temperature}
                        onChange={(e) => setTemperature(parseInt(e.target.value))}
                        className="cosmic-slider"
                    />
                    <div className="flex justify-between text-xs text-textSecondary mt-2">
                        <span>100K</span>
                        <span>10,000K</span>
                    </div>
                </div>

                {/* Particle Count */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Particle Count
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {particleCount.toLocaleString()} particles
                    </p>
                    <input
                        type="range"
                        min={100}
                        max={2000}
                        step={100}
                        value={particleCount}
                        onChange={(e) => setParticleCount(parseInt(e.target.value))}
                        className="cosmic-slider"
                    />
                </div>

                {/* Distribution Type */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Distribution Type
                    </label>
                    <select
                        value={distribution}
                        onChange={(e) => setDistribution(e.target.value)}
                        className="w-full bg-surface border-2 border-gray-700 rounded-lg p-3 text-textPrimary focus:border-primary outline-none"
                    >
                        <option value="maxwell-boltzmann">Maxwell-Boltzmann</option>
                        <option value="uniform">Uniform (comparison)</option>
                    </select>
                </div>
            </div>

            {/* Statistics */}
            <div className="cosmic-card">
                <h3 className="text-lg font-semibold mb-4 text-primary">
                    Statistical Properties
                </h3>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <div className="text-sm text-textSecondary mb-1">Average Velocity</div>
                        <div className="text-xl font-mono text-accent">
                            {(stats.avg * 1000).toFixed(0)} m/s
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-textSecondary mb-1">RMS Velocity</div>
                        <div className="text-xl font-mono text-primary">
                            {(stats.rms * 1000).toFixed(0)} m/s
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-textSecondary mb-1">Most Probable</div>
                        <div className="text-xl font-mono text-success">
                            {(stats.mostProb * 1000).toFixed(0)} m/s
                        </div>
                    </div>
                </div>
                <div className="mt-4 text-xs text-textSecondary">
                    💡 Higher temperature = wider velocity distribution
                </div>
            </div>
        </CosmicContainer>
    );
};

export default PhaseSpaceExplorer;
