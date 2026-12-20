import { motion } from 'framer-motion';
import { useState } from 'react';
import '../../../styles/cosmic-effects.css';

const CosmicContainer = ({
    title,
    description,
    children,
    isLoading = false,
    onReset,
    className = ''
}) => {
    const [isPaused, setIsPaused] = useState(false);

    return (
        <motion.div
            className={`max-w-7xl mx-auto space-y-6 ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-3xl md:text-4xl font-heading font-bold text-gradient">
                    {title}
                </h1>
                {description && (
                    <p className="text-textSecondary text-lg">
                        {description}
                    </p>
                )}
            </div>

            {/* Main Content */}
            <div className="cosmic-glow bg-surface/80 backdrop-blur-xl rounded-2xl p-6">
                {isLoading ? (
                    <div className="flex items-center justify-center h-96">
                        <div className="cosmic-pulse">
                            <div className="text-primary text-xl">Loading simulator...</div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Control Bar */}
                        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-700">
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => setIsPaused(!isPaused)}
                                    className="cosmic-button"
                                    title={isPaused ? 'Resume' : 'Pause'}
                                >
                                    {isPaused ? '▶ Resume' : '⏸ Pause'}
                                </button>
                                {onReset && (
                                    <button
                                        onClick={onReset}
                                        className="cosmic-button"
                                        title="Reset"
                                    >
                                        🔄 Reset
                                    </button>
                                )}
                            </div>
                            <div className="text-sm text-textSecondary">
                                {isPaused && '⏸ Simulation Paused'}
                            </div>
                        </div>

                        {/* Simulator Content */}
                        <div className={isPaused ? 'opacity-50 pointer-events-none' : ''}>
                            {children}
                        </div>
                    </>
                )}
            </div>

            {/* Info Card */}
            <div className="cosmic-card">
                <div className="flex items-start gap-4">
                    <div className="text-4xl">💡</div>
                    <div>
                        <h3 className="text-lg font-semibold text-textPrimary mb-2">
                            Interactive Physics Simulation
                        </h3>
                        <p className="text-sm text-textSecondary">
                            Adjust the controls to explore different scenarios. All calculations use real physics equations.
                            {isPaused && ' Simulation is currently paused to save performance.'}
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default CosmicContainer;
