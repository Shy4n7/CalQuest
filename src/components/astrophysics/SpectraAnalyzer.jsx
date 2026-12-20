import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import CosmicContainer from './shared/CosmicContainer';
import '../../styles/cosmic-effects.css';

const SpectraAnalyzer = ({ onNavigate }) => {
    const canvasRef = useRef(null);
    const [selectedPreset, setSelectedPreset] = useState('sun');
    const [slitWidth, setSlitWidth] = useState(50);
    const [detectedLines, setDetectedLines] = useState([]);
    const [dopplerShift, setDopplerShift] = useState(0);
    const animationRef = useRef(null);

    // Spectral line data (wavelengths in nm)
    const presets = {
        sun: {
            name: 'Sun (G-type Star)',
            lines: [
                { wavelength: 656.3, element: 'H-alpha', intensity: 0.9, color: '#ff0000' },
                { wavelength: 589.0, element: 'Na D', intensity: 0.7, color: '#ffaa00' },
                { wavelength: 486.1, element: 'H-beta', intensity: 0.6, color: '#00aaff' },
                { wavelength: 393.4, element: 'Ca K', intensity: 0.5, color: '#6666ff' },
            ]
        },
        hydrogen: {
            name: 'Hydrogen Cloud',
            lines: [
                { wavelength: 656.3, element: 'H-alpha', intensity: 1.0, color: '#ff0000' },
                { wavelength: 486.1, element: 'H-beta', intensity: 0.8, color: '#00aaff' },
                { wavelength: 434.0, element: 'H-gamma', intensity: 0.6, color: '#0066ff' },
                { wavelength: 410.2, element: 'H-delta', intensity: 0.4, color: '#0044ff' },
            ]
        },
        redshifted: {
            name: 'Distant Galaxy (z=0.1)',
            lines: [
                { wavelength: 721.9, element: 'H-alpha (shifted)', intensity: 0.8, color: '#ff4444' },
                { wavelength: 647.9, element: 'Na D (shifted)', intensity: 0.6, color: '#ffcc44' },
                { wavelength: 534.7, element: 'H-beta (shifted)', intensity: 0.5, color: '#44aaff' },
            ]
        },
        helium: {
            name: 'Helium Gas',
            lines: [
                { wavelength: 587.6, element: 'He D3', intensity: 1.0, color: '#ffdd00' },
                { wavelength: 501.6, element: 'He I', intensity: 0.7, color: '#00ff88' },
                { wavelength: 447.1, element: 'He I', intensity: 0.6, color: '#0088ff' },
                { wavelength: 388.9, element: 'He I', intensity: 0.5, color: '#8800ff' },
            ]
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const rect = canvas.getBoundingClientRect();
        const width = canvas.width = rect.width;
        const height = canvas.height = rect.height;

        const drawSpectrum = () => {
            ctx.clearRect(0, 0, width, height);

            // Draw background
            ctx.fillStyle = '#0a0a1a';
            ctx.fillRect(0, 0, width, height);

            // Draw continuous spectrum (rainbow background)
            const gradient = ctx.createLinearGradient(0, 0, width, 0);
            gradient.addColorStop(0, '#8b00ff');    // UV
            gradient.addColorStop(0.2, '#0000ff');  // Blue
            gradient.addColorStop(0.4, '#00ff00');  // Green
            gradient.addColorStop(0.6, '#ffff00');  // Yellow
            gradient.addColorStop(0.8, '#ff0000');  // Red
            gradient.addColorStop(1, '#440000');    // IR

            ctx.fillStyle = gradient;
            ctx.globalAlpha = 0.3;
            ctx.fillRect(50, height / 2 - 60, width - 100, 120);
            ctx.globalAlpha = 1;

            // Draw wavelength scale
            ctx.strokeStyle = 'rgba(107, 141, 214, 0.3)';
            ctx.lineWidth = 1;
            for (let wl = 400; wl <= 700; wl += 50) {
                const x = 50 + ((wl - 380) / 340) * (width - 100);
                ctx.beginPath();
                ctx.moveTo(x, height / 2 - 70);
                ctx.lineTo(x, height / 2 + 70);
                ctx.stroke();

                ctx.fillStyle = '#6B8DD6';
                ctx.font = '10px Inter';
                ctx.textAlign = 'center';
                ctx.fillText(`${wl}nm`, x, height / 2 + 90);
            }

            // Draw spectral lines
            const currentPreset = presets[selectedPreset];
            const detectedLinesTemp = [];

            currentPreset.lines.forEach((line, index) => {
                const wavelength = line.wavelength + dopplerShift;
                if (wavelength < 380 || wavelength > 720) return;

                const x = 50 + ((wavelength - 380) / 340) * (width - 100);

                // Draw absorption line (dark)
                ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
                ctx.fillRect(x - 2, height / 2 - 60, 4, 120);

                // Draw glow
                const lineGradient = ctx.createLinearGradient(x - 10, 0, x + 10, 0);
                lineGradient.addColorStop(0, 'rgba(0, 212, 255, 0)');
                lineGradient.addColorStop(0.5, `rgba(0, 212, 255, ${line.intensity * 0.5})`);
                lineGradient.addColorStop(1, 'rgba(0, 212, 255, 0)');
                ctx.fillStyle = lineGradient;
                ctx.fillRect(x - 10, height / 2 - 70, 20, 140);

                // Label
                ctx.fillStyle = '#00d4ff';
                ctx.font = 'bold 11px Inter';
                ctx.textAlign = 'center';
                ctx.fillText(line.element, x, height / 2 - 80);
                ctx.font = '9px Inter';
                ctx.fillText(`${wavelength.toFixed(1)}nm`, x, height / 2 - 68);

                detectedLinesTemp.push({
                    element: line.element,
                    wavelength: wavelength.toFixed(1),
                    original: line.wavelength
                });
            });

            setDetectedLines(detectedLinesTemp);

            // Draw diffraction grating visualization
            const gratingY = height - 100;
            ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
            ctx.lineWidth = 2;

            const slits = Math.floor(slitWidth / 5);
            for (let i = 0; i < slits; i++) {
                const x = width / 2 - (slits * 6) / 2 + i * 6;
                ctx.beginPath();
                ctx.moveTo(x, gratingY - 20);
                ctx.lineTo(x, gratingY + 20);
                ctx.stroke();
            }

            // Grating label
            ctx.fillStyle = '#00d4ff';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(`Diffraction Grating (${slits} slits)`, width / 2, gratingY + 40);
        };

        drawSpectrum();
        animationRef.current = requestAnimationFrame(drawSpectrum);

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [selectedPreset, slitWidth, dopplerShift]);

    const calculateRedshift = () => {
        if (detectedLines.length === 0) return 0;
        const avgShift = detectedLines.reduce((sum, line) => {
            return sum + (parseFloat(line.wavelength) - line.original) / line.original;
        }, 0) / detectedLines.length;
        return avgShift;
    };

    const calculateVelocity = () => {
        const z = calculateRedshift();
        const c = 299792; // km/s
        return (z * c).toFixed(0);
    };

    const handleReset = () => {
        setSelectedPreset('sun');
        setSlitWidth(50);
        setDopplerShift(0);
    };

    return (
        <CosmicContainer
            title="Spectra Analyzer"
            description="Analyze stellar spectra and measure Doppler shifts"
            onReset={handleReset}
        >
            {/* Canvas */}
            <div className="relative mb-6">
                <canvas
                    ref={canvasRef}
                    className="w-full h-[500px] bg-background/50 rounded-xl cosmic-glow"
                />
            </div>

            {/* Controls */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
                {/* Preset Selector */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Spectrum Preset
                    </label>
                    <select
                        value={selectedPreset}
                        onChange={(e) => setSelectedPreset(e.target.value)}
                        className="w-full bg-surface border-2 border-gray-700 rounded-lg p-3 text-textPrimary focus:border-primary outline-none"
                    >
                        {Object.entries(presets).map(([key, preset]) => (
                            <option key={key} value={key}>
                                {preset.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Slit Width */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Grating Slit Width
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {Math.floor(slitWidth / 5)} slits
                    </p>
                    <input
                        type="range"
                        min={10}
                        max={100}
                        step={5}
                        value={slitWidth}
                        onChange={(e) => setSlitWidth(parseInt(e.target.value))}
                        className="cosmic-slider"
                    />
                </div>

                {/* Doppler Shift */}
                <div className="cosmic-card">
                    <label className="block text-lg font-semibold mb-3">
                        Doppler Shift
                    </label>
                    <p className="text-sm text-textSecondary mb-3">
                        {dopplerShift > 0 ? '+' : ''}{dopplerShift.toFixed(1)} nm
                    </p>
                    <input
                        type="range"
                        min={-50}
                        max={50}
                        step={0.5}
                        value={dopplerShift}
                        onChange={(e) => setDopplerShift(parseFloat(e.target.value))}
                        className="cosmic-slider"
                    />
                </div>
            </div>

            {/* Results */}
            <div className="grid md:grid-cols-2 gap-4">
                {/* Detected Lines */}
                <div className="cosmic-card">
                    <h3 className="text-lg font-semibold mb-3 text-primary">
                        Detected Spectral Lines
                    </h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {detectedLines.map((line, i) => (
                            <div key={i} className="flex justify-between text-sm">
                                <span className="text-textPrimary">{line.element}</span>
                                <span className="text-accent">{line.wavelength} nm</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Analysis */}
                <div className="cosmic-card">
                    <h3 className="text-lg font-semibold mb-3 text-primary">
                        Doppler Analysis
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-textSecondary">Redshift (z):</span>
                            <span className="text-textPrimary font-mono">
                                {calculateRedshift().toFixed(4)}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-textSecondary">Velocity:</span>
                            <span className="text-accent font-mono">
                                {calculateVelocity()} km/s
                            </span>
                        </div>
                        <div className="text-xs text-textSecondary mt-2">
                            {dopplerShift > 0 && '🔴 Redshifted - Moving away'}
                            {dopplerShift < 0 && '🔵 Blueshifted - Moving toward us'}
                            {dopplerShift === 0 && '⚪ No relative motion'}
                        </div>
                    </div>
                </div>
            </div>
        </CosmicContainer>
    );
};

export default SpectraAnalyzer;
