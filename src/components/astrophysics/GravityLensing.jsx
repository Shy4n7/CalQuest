import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GravityLensing = () => {
    const canvasRef = useRef(null);
    const [blackHolePos, setBlackHolePos] = useState({ x: 0.5, y: 0.5 }); // Normalized 0-1
    const [blackHoleMass, setBlackHoleMass] = useState(10);
    const [isDragging, setIsDragging] = useState(false);
    const animationRef = useRef(null);

    // Background objects (stars/galaxies behind the black hole)
    const backgroundObjects = useRef([
        { x: 0.2, y: 0.3, size: 8, color: '#FFD700', type: 'star', name: 'Star A' },
        { x: 0.8, y: 0.3, size: 8, color: '#FF6B6B', type: 'star', name: 'Star B' },
        { x: 0.5, y: 0.2, size: 12, color: '#4ECDC4', type: 'galaxy', name: 'Galaxy 1' },
        { x: 0.3, y: 0.7, size: 10, color: '#95E1D3', type: 'galaxy', name: 'Galaxy 2' },
        { x: 0.7, y: 0.7, size: 8, color: '#FFA07A', type: 'star', name: 'Star C' },
        { x: 0.15, y: 0.6, size: 7, color: '#87CEEB', type: 'star', name: 'Star D' },
        { x: 0.85, y: 0.65, size: 9, color: '#DDA0DD', type: 'star', name: 'Star E' },
    ]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        let animationStartTime = null;

        const draw = (timestamp) => {
            if (!animationStartTime) animationStartTime = timestamp;
            const elapsed = timestamp - animationStartTime;

            const width = canvas.width;
            const height = canvas.height;

            ctx.clearRect(0, 0, width, height);

            // Background
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, width, height);

            // Draw minimal stars in background (very slow twinkling)
            for (let i = 0; i < 50; i++) {
                const x = (i * 137.5) % width;
                const y = (i * 217.3) % height;
                // Very slow twinkling - cycle every 10 seconds
                const brightness = 0.3 + Math.sin(elapsed * 0.0001 + i) * 0.1;
                ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
                ctx.beginPath();
                ctx.arc(x, y, 1, 0, Math.PI * 2);
                ctx.fill();
            }

            const bhX = blackHolePos.x * width;
            const bhY = blackHolePos.y * height;
            const schwarzschildRadius = blackHoleMass * 2.5;
            const einsteinRadius = schwarzschildRadius * 3;

            backgroundObjects.current.forEach((obj) => {
                const objX = obj.x * width;
                const objY = obj.y * height;

                const dx = objX - bhX;
                const dy = objY - bhY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                const lensedPositions = [];

                if (distance > schwarzschildRadius * 1.2) {
                    // Primary lensed image
                    const bendingAngle = (einsteinRadius * einsteinRadius) / (distance * distance);
                    const lensStrength = Math.min(bendingAngle * 50, 1);

                    const angle = Math.atan2(dy, dx);
                    const bentDistance = distance + lensStrength * einsteinRadius;

                    const lensedX = bhX + Math.cos(angle) * bentDistance;
                    const lensedY = bhY + Math.sin(angle) * bentDistance;

                    lensedPositions.push({
                        x: lensedX,
                        y: lensedY,
                        brightness: 1 - lensStrength * 0.5
                    });

                    // Secondary image (Einstein ring effect)
                    if (distance < einsteinRadius * 2.5) {
                        const ringAngle = angle + Math.PI;
                        const ringDistance = einsteinRadius * 0.9;
                        lensedPositions.push({
                            x: bhX + Math.cos(ringAngle) * ringDistance,
                            y: bhY + Math.sin(ringAngle) * ringDistance,
                            brightness: 0.4
                        });
                    }
                }

                // Draw lensed images
                lensedPositions.forEach((lensed, idx) => {
                    const size = obj.size * lensed.brightness;

                    if (obj.type === 'star') {
                        const gradient = ctx.createRadialGradient(lensed.x, lensed.y, 0, lensed.x, lensed.y, size * 2.5);
                        gradient.addColorStop(0, obj.color);
                        gradient.addColorStop(0.4, `${obj.color}AA`);
                        gradient.addColorStop(1, 'transparent');

                        ctx.fillStyle = gradient;
                        ctx.beginPath();
                        ctx.arc(lensed.x, lensed.y, size * 2.5, 0, Math.PI * 2);
                        ctx.fill();

                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(lensed.x, lensed.y, size * 0.4, 0, Math.PI * 2);
                        ctx.fill();
                    } else {
                        ctx.save();
                        ctx.translate(lensed.x, lensed.y);

                        for (let i = 0; i < 3; i++) {
                            const angle = (i * Math.PI * 2) / 3;
                            ctx.strokeStyle = `${obj.color}${Math.floor(lensed.brightness * 200).toString(16).padStart(2, '0')}`;
                            ctx.lineWidth = 2;
                            ctx.beginPath();
                            for (let t = 0; t < Math.PI * 2; t += 0.1) {
                                const r = size * 0.3 * t;
                                const x = Math.cos(t + angle) * r;
                                const y = Math.sin(t + angle) * r;
                                if (t === 0) ctx.moveTo(x, y);
                                else ctx.lineTo(x, y);
                            }
                            ctx.stroke();
                        }

                        ctx.restore();
                    }

                    // Label
                    if (idx === 0) {
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                        ctx.font = '11px Inter';
                        ctx.textAlign = 'center';
                        ctx.fillText(obj.name, lensed.x, lensed.y + size + 15);
                    }
                });

                // Draw original position (very faded)
                ctx.globalAlpha = 0.15;
                ctx.fillStyle = obj.color;
                ctx.beginPath();
                ctx.arc(objX, objY, obj.size * 0.25, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            });

            // Draw BLACK HOLE (side view with elliptical disk)
            const diskInnerRadius = schwarzschildRadius * 1.5;
            const diskOuterRadius = schwarzschildRadius * 4;

            // Draw accretion disk (back part)
            for (let r = diskOuterRadius; r > diskInnerRadius; r -= 2) {
                const progress = (r - diskInnerRadius) / (diskOuterRadius - diskInnerRadius);

                let color;
                if (progress > 0.7) {
                    color = `rgba(255, 140, 60, ${0.7 * (1 - progress)})`;
                } else if (progress > 0.4) {
                    color = `rgba(255, 180, 80, ${0.85})`;
                } else {
                    color = `rgba(255, 220, 150, ${0.95})`;
                }

                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(bhX, bhY, r, r * 0.3, 0, Math.PI, Math.PI * 2);
                ctx.stroke();
            }

            // Event horizon
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(bhX, bhY, schwarzschildRadius, 0, Math.PI * 2);
            ctx.fill();

            // Inner shadow
            const horizonEdgeGradient = ctx.createRadialGradient(
                bhX, bhY, schwarzschildRadius * 0.8,
                bhX, bhY, schwarzschildRadius
            );
            horizonEdgeGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
            horizonEdgeGradient.addColorStop(1, 'rgba(50, 30, 0, 0.6)');
            ctx.fillStyle = horizonEdgeGradient;
            ctx.beginPath();
            ctx.arc(bhX, bhY, schwarzschildRadius, 0, Math.PI * 2);
            ctx.fill();

            // Draw accretion disk (front part)
            for (let r = diskOuterRadius; r > diskInnerRadius; r -= 2) {
                const progress = (r - diskInnerRadius) / (diskOuterRadius - diskInnerRadius);

                let color;
                if (progress > 0.7) {
                    color = `rgba(255, 140, 60, ${0.7 * (1 - progress)})`;
                } else if (progress > 0.4) {
                    color = `rgba(255, 180, 80, ${0.85})`;
                } else {
                    color = `rgba(255, 220, 150, ${0.95})`;
                }

                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(bhX, bhY, r, r * 0.3, 0, 0, Math.PI);
                ctx.stroke();
            }

            // Bright glow
            const glowGradient = ctx.createRadialGradient(
                bhX, bhY, diskInnerRadius,
                bhX, bhY, diskOuterRadius * 1.3
            );
            glowGradient.addColorStop(0, 'rgba(255, 200, 100, 0.3)');
            glowGradient.addColorStop(0.5, 'rgba(255, 150, 60, 0.15)');
            glowGradient.addColorStop(1, 'transparent');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(bhX, bhY, diskOuterRadius * 1.3, 0, Math.PI * 2);
            ctx.fill();

            animationRef.current = requestAnimationFrame(draw);
        };

        animationRef.current = requestAnimationFrame(draw);

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [blackHolePos, blackHoleMass]);

    const handleMouseDown = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        const dx = x - blackHolePos.x;
        const dy = y - blackHolePos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 0.15) {
            setIsDragging(true);
        }
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const x = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
        const y = Math.max(0.1, Math.min(0.9, (e.clientY - rect.top) / rect.height));

        setBlackHolePos({ x, y });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    return (
        <div className="space-y-6">
            {/* Info */}
            <div className="cosmic-card">
                <h3 className="text-xl font-bold text-primary mb-3">Gravitational Lensing</h3>
                <p className="text-sm text-textSecondary mb-4">
                    <strong className="text-textPrimary">Drag the black hole</strong> to move it around and watch how it bends light from background stars and galaxies in real-time!
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-black border-2 border-orange-500"></div>
                        <span className="text-textSecondary">Event Horizon</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-2 bg-gradient-to-r from-orange-500 to-yellow-300"></div>
                        <span className="text-textSecondary">Accretion Disk</span>
                    </div>
                </div>
            </div>

            {/* Canvas */}
            <div className="relative">
                <canvas
                    ref={canvasRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    className={`w-full h-[600px] bg-background/50 rounded-xl cosmic-glow ${isDragging ? 'cursor-grabbing' : 'cursor-grab'
                        }`}
                />
            </div>

            {/* Controls */}
            <div className="grid md:grid-cols-2 gap-4">
                <div className="cosmic-card">
                    <label className="block text-sm font-semibold mb-3 text-textPrimary">
                        Black Hole Mass: {blackHoleMass} M☉
                    </label>
                    <input
                        type="range"
                        min={5}
                        max={50}
                        step={1}
                        value={blackHoleMass}
                        onChange={(e) => setBlackHoleMass(parseInt(e.target.value))}
                        className="cosmic-slider w-full"
                    />
                    <p className="text-xs text-textSecondary mt-2">
                        Larger mass = stronger lensing effect & bigger accretion disk
                    </p>
                </div>

                <div className="cosmic-card">
                    <label className="block text-sm font-semibold mb-3 text-textPrimary">
                        Quick Actions
                    </label>
                    <button
                        onClick={() => setBlackHolePos({ x: 0.5, y: 0.5 })}
                        className="px-4 py-2 rounded-lg font-semibold bg-surface/50 text-textSecondary hover:bg-surface transition-all"
                    >
                        Center Black Hole
                    </button>
                </div>
            </div>

            {/* Educational Info */}
            <div className="cosmic-card bg-primary/5 border-primary/20">
                <h4 className="text-lg font-semibold text-primary mb-3">How Gravitational Lensing Works</h4>
                <div className="space-y-2 text-sm text-textSecondary">
                    <p>
                        <strong className="text-textPrimary">Einstein's Prediction:</strong> Massive objects bend spacetime,
                        causing light to follow curved paths around them.
                    </p>
                    <p>
                        <strong className="text-textPrimary">Multiple Images:</strong> A single background object can appear
                        in multiple locations due to different light paths around the black hole.
                    </p>
                    <p>
                        <strong className="text-textPrimary">Einstein Ring:</strong> When perfectly aligned, the lensed images
                        form a ring around the black hole - just like the famous M87 black hole image!
                    </p>
                    <p>
                        <strong className="text-textPrimary">Real Applications:</strong> Astronomers use gravitational lensing
                        to study distant galaxies and detect dark matter!
                    </p>
                </div>
            </div>
        </div>
    );
};

export default GravityLensing;
