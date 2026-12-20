import { motion } from 'framer-motion';
import { Icon } from './icons';
import useTutorStore from '../store/tutorStore';
import useAuthStore from '../store/authStore';

const TutorButton = ({ lessonId }) => {
    const { isOpen, toggleTutor, setCurrentLesson, usageStats } = useTutorStore();
    const { isAuthenticated } = useAuthStore();

    const handleClick = () => {
        if (lessonId) {
            setCurrentLesson(lessonId);
        }
        toggleTutor();
    };

    if (!isAuthenticated) {
        return null; // Only show for logged-in users
    }

    const { limit } = usageStats;
    const isUnlimited = limit > 1000; // If limit is very high, treat as unlimited

    return (
        <motion.button
            onClick={handleClick}
            className={`fixed bottom-6 right-6 z-40 group ${isOpen ? 'hidden' : ''}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300 }}
        >
            {/* Main Button */}
            <div className="relative">
                <div className="w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all bg-gradient-to-br from-primary to-secondary">
                    <Icon name="star" size={28} color="white" />
                </div>

                {/* Pulsing Ring Animation */}
                <motion.div
                    className="absolute inset-0 rounded-full bg-primary opacity-30"
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.3, 0, 0.3]
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }}
                />

                {/* Unlimited Badge */}
                {isUnlimited && (
                    <div className="absolute -top-1 -right-1 px-2 h-6 bg-accent rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-background">
                        ∞
                    </div>
                )}
            </div>

            {/* Tooltip */}
            <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <div className="bg-surface border border-textPrimary/20 rounded-lg px-3 py-2 shadow-xl whitespace-nowrap">
                    <p className="text-sm font-semibold text-textPrimary">
                        🤖 Need help? Ask AI Tutor!
                    </p>
                    <p className="text-xs text-textSecondary mt-1">
                        Unlimited questions!
                    </p>
                </div>
            </div>
        </motion.button>
    );
};

export default TutorButton;
