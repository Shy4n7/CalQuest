import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CinematicIntro = ({ onComplete }) => {
    const canvasRef = useRef(null);
    const [phase, setPhase] = useState(0); // 0: starfield, 1: reticle, 2: beam, 3: spectrum, 4: button
    const animationRef = useRef(null);
    const particlesRef = useRef([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Initialize particles (stars)
        for (let i = 0; i < 100; i++) {
            particlesRef.current.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                z: Math.random() * 1000,
                size: Math.random() * 2
            });
        }

        let cameraZ = 0;
        let reticleProgress = 0;
        let beamProgress = 0;
        let spectrumProgress = 0;

        const animate = () => {
            ctx.fillStyle = 'rgba(10, 10, 26, 0.3)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Phase 0-1: Starfield with camera movement
            if (phase <= 1) {
                cameraZ += 2;
                particlesRef.current.forEach(particle => {
                    const x = (particle.x - canvas.width / 2) * (1000 / (1000 - particle.z + cameraZ)) + canvas.width / 2;
                    const y = (particle.y - canvas.height / 2) * (1000 / (1000 - particle.z + cameraZ)) + canvas.height / 2;
                    const size = particle.size * (1000 / (1000 - particle.z + cameraZ));

                    if (x >= 0 && x <= canvas.width && y >= 0 && y <= canvas.height) {
                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(x, y, size, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // Reset particle if it goes behind camera
                    if (particle.z - cameraZ < -500) {
                        particle.z += 1000;
                    }
                });
            }

            // Phase 1: Reticle framing target
            if (phase === 1) {
                reticleProgress = Math.min(reticleProgress + 0.02, 1);
                const centerX = canvas.width / 2;
                const centerY = canvas.height / 2;
                const size = 100 * reticleProgress;

                ctx.strokeStyle = `rgba(0, 212, 255, ${reticleProgress})`;
                ctx.lineWidth = 2;

                // Crosshair
                ctx.beginPath();
                ctx.moveTo(centerX - size, centerY);
                ctx.lineTo(centerX + size, centerY);
                ctx.moveTo(centerX, centerY - size);
                ctx.lineTo(centerX, centerY + size);
                ctx.stroke();

                // Corner brackets
                const bracketSize = 40;
                ctx.beginPath();
                // Top-left
                ctx.moveTo(centerX - size, centerY - size + bracketSize);
                ctx.lineTo(centerX - size, centerY - size);
                ctx.lineTo(centerX - size + bracketSize, centerY - size);
                // Top-right
                ctx.moveTo(centerX + size - bracketSize, centerY - size);
                ctx.lineTo(centerX + size, centerY - size);
                ctx.lineTo(centerX + size, centerY - size + bracketSize);
                // Bottom-right
                ctx.moveTo(centerX + size, centerY + size - bracketSize);
                ctx.lineTo(centerX + size, centerY + size);
                ctx.lineTo(centerX + size - bracketSize, centerY + size);
                // Bottom-left
                ctx.moveTo(centerX - size + bracketSize, centerY + size);
                ctx.lineTo(centerX - size, centerY + size);
                ctx.lineTo(centerX - size, centerY + size - bracketSize);
                ctx.stroke();

                // Target star
                ctx.fillStyle = `rgba(255, 215, 0, ${reticleProgress})`;
                ctx.beginPath();
                ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
                ctx.fill();

                if (reticleProgress >= 1) {
                    setTimeout(() => setPhase(2), 500);
                }
            }

            // Phase 2: Light beam traveling
            if (phase === 2) {
                beamProgress = Math.min(beamProgress + 0.015, 1);
                const startX = canvas.width / 2;
                const startY = canvas.height / 2;
                const endX = canvas.width / 2;
                const endY = canvas.height - 100;
                const currentY = startY + (endY - startY) * beamProgress;

                // Photon particles
                for (let i = 0; i < 5; i++) {
                    const offset = i * 20;
                    const y = currentY - offset;
                    if (y > startY && y < endY) {
                        ctx.fillStyle = `rgba(0, 212, 255, ${1 - offset / 100})`;
                        ctx.beginPath();
                        ctx.arc(startX + (Math.random() - 0.5) * 10, y, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }

                // Beam glow
                const gradient = ctx.createLinearGradient(startX, startY, startX, currentY);
                gradient.addColorStop(0, 'rgba(0, 212, 255, 0)');
                gradient.addColorStop(1, 'rgba(0, 212, 255, 0.3)');
                ctx.fillStyle = gradient;
                ctx.fillRect(startX - 2, startY, 4, currentY - startY);

                if (beamProgress >= 1) {
                    setTimeout(() => setPhase(3), 300);
                }
            }

            // Phase 3: Spectrum appearing
            if (phase === 3) {
                spectrumProgress = Math.min(spectrumProgress + 0.02, 1);
                const spectrumY = canvas.height - 150;
                const spectrumWidth = 400 * spectrumProgress;
                const spectrumHeight = 80;

                // Spectrum gradient
                const gradient = ctx.createLinearGradient(
                    canvas.width / 2 - spectrumWidth / 2,
                    0,
                    canvas.width / 2 + spectrumWidth / 2,
                    0
                );
                gradient.addColorStop(0, '#8b00ff');
                gradient.addColorStop(0.2, '#0000ff');
                gradient.addColorStop(0.4, '#00ff00');
                gradient.addColorStop(0.6, '#ffff00');
                gradient.addColorStop(0.8, '#ff0000');
                gradient.addColorStop(1, '#440000');

                ctx.fillStyle = gradient;
                ctx.globalAlpha = spectrumProgress;
                ctx.fillRect(
                    canvas.width / 2 - spectrumWidth / 2,
                    spectrumY,
                    spectrumWidth,
                    spectrumHeight
                );
                ctx.globalAlpha = 1;

                // HUD frame
                ctx.strokeStyle = `rgba(0, 212, 255, ${spectrumProgress})`;
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    canvas.width / 2 - spectrumWidth / 2 - 10,
                    spectrumY - 10,
                    spectrumWidth + 20,
                    spectrumHeight + 20
                );

                if (spectrumProgress >= 1) {
                    setTimeout(() => setPhase(4), 500);
                }
            }

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        // Auto-advance phases
        if (phase === 0) {
            setTimeout(() => setPhase(1), 2000);
        }

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [phase]);

    return (
        <div className="fixed inset-0 z-50 bg-background">
            <canvas ref={canvasRef} className="w-full h-full" />

            <AnimatePresence>
                {phase === 4 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute inset-0 flex flex-col items-center justify-center"
                    >
                        <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="text-center space-y-6"
                        >
                            <h1 className="text-4xl font-bold text-primary cosmic-glow">
                                INCOMING TRANSMISSION
                            </h1>
                            <p className="text-xl text-textSecondary max-w-2xl">
                                Deep Space Observatory has detected a mysterious object.
                                <br />
                                Analyze its light spectrum to uncover its secrets.
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={onComplete}
                                className="cosmic-button text-lg px-8 py-4 mt-8"
                            >
                                Start Analysis
                            </motion.button>
                            <button
                                onClick={onComplete}
                                className="block mx-auto mt-4 text-sm text-textSecondary hover:text-textPrimary transition-colors"
                            >
                                Skip Intro
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CinematicIntro;
