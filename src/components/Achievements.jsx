import { motion } from 'framer-motion';
import { useUserStore } from '../store/userStore';
import { cardVariants, staggerContainerVariants } from '../utils/animations';
import { Icon } from './icons';

const Achievements = ({ onNavigate }) => {
    const { achievements } = useUserStore();
    const safeAchievements = achievements || [];

    const allAchievements = [
        // Beginner Achievements
        { id: 'calculus-rookie', icon: 'derivative', color: '#6B8DD6', name: 'Calculus Rookie', description: 'Complete your first calculus lesson' },
        { id: 'first-steps', icon: 'book', color: '#8B7EC8', name: 'First Steps', description: 'Start your CalQuest journey' },

        // Quiz Achievements
        { id: 'quiz-master', icon: 'quiz', color: '#8B7EC8', name: 'Quiz Master', description: 'Score 100% on any quiz' },
        { id: 'perfect-score', icon: 'star', color: '#FBBF24', name: 'Perfect Score', description: 'Get 100% on all quizzes' },
        { id: 'speed-demon', icon: 'lightning', color: '#EF4444', name: 'Speed Demon', description: 'Complete a quiz in under 2 minutes' },
        { id: 'quiz-champion', icon: 'trophy', color: '#F59E0B', name: 'Quiz Champion', description: 'Complete 10 quizzes' },

        // Streak Achievements
        { id: 'streak-3days', icon: 'badge', color: '#E8A87C', name: '3-Day Streak', description: 'Log in for 3 consecutive days' },
        { id: 'streak-7days', icon: 'badge', color: '#F59E0B', name: '7-Day Streak', description: 'Log in for 7 consecutive days' },
        { id: 'streak-30days', icon: 'badge', color: '#EF4444', name: '30-Day Streak', description: 'Log in for 30 consecutive days' },
        { id: 'dedicated-learner', icon: 'badge', color: '#DC2626', name: 'Dedicated Learner', description: 'Log in for 100 consecutive days' },

        // Lesson Achievements
        { id: 'lesson-master', icon: 'book', color: '#10B981', name: 'Lesson Master', description: 'Complete all calculus lessons' },
        { id: 'derivative-expert', icon: 'derivative', color: '#3B82F6', name: 'Derivative Expert', description: 'Master all derivative concepts' },
        { id: 'integral-guru', icon: 'integral', color: '#8B5CF6', name: 'Integral Guru', description: 'Master all integral concepts' },

        // Astrophysics Achievements
        { id: 'explorer', icon: 'telescope', color: '#3B82F6', name: 'Explorer', description: 'Try all astrophysics simulators' },
        { id: 'black-hole-master', icon: 'planet', color: '#1F2937', name: 'Black Hole Master', description: 'Spend 30 minutes in Black Hole Explorer' },
        { id: 'orbit-architect', icon: 'orbit', color: '#06B6D4', name: 'Orbit Architect', description: 'Create 10 stable orbits' },
        { id: 'cosmic-calculator', icon: 'calculator', color: '#F59E0B', name: 'Cosmic Calculator', description: 'Use all cosmic calculators' },

        // Special Achievements
        { id: 'night-owl', icon: 'moon', color: '#6366F1', name: 'Night Owl', description: 'Complete a lesson after midnight' },
        { id: 'early-bird', icon: 'sun', color: '#FBBF24', name: 'Early Bird', description: 'Complete a lesson before 6 AM' },
        { id: 'completionist', icon: 'check', color: '#10B981', name: 'Completionist', description: 'Unlock all achievements' },
    ];

    const isUnlocked = (achievementId) => safeAchievements.includes(achievementId);

    return (
        <motion.div
            className="max-w-6xl mx-auto space-y-8"
            initial="hidden"
            animate="visible"
            variants={staggerContainerVariants}
        >
            {/* Header */}
            < motion.div variants={cardVariants} className="text-center space-y-4" >
                <h1 className="text-4xl md:text-5xl font-heading font-bold text-gradient flex items-center justify-center gap-3">
                    <Icon name="trophy" size={48} color="#E8A87C" />
                    Achievements
                </h1>
                <p className="text-xl text-textSecondary">
                    Track your progress and unlock rewards!
                </p>
            </motion.div >

            {/* Stats */}
            < motion.div variants={cardVariants} className="glass-effect rounded-xl p-6" >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                        <div className="text-3xl font-bold text-primary">{safeAchievements.length}</div>
                        <div className="text-sm text-textSecondary">Unlocked</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-secondary">{allAchievements.length - safeAchievements.length}</div>
                        <div className="text-sm text-textSecondary">Locked</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-accent">{Math.round((safeAchievements.length / allAchievements.length) * 100)}%</div>
                        <div className="text-sm text-textSecondary">Complete</div>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-success">{allAchievements.length}</div>
                        <div className="text-sm text-textSecondary">Total</div>
                    </div>
                </div>
            </motion.div >

            {/* Achievements Grid */}
            < motion.div variants={cardVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" >
                {
                    allAchievements.map((achievement) => {
                        const unlocked = isUnlocked(achievement.id);
                        return (
                            <motion.div
                                key={achievement.id}
                                className={`glass-effect rounded-xl p-6 ${unlocked ? 'border-2 border-accent glow-warm' : 'border border-gray-700 opacity-60'}`}
                                whileHover={{ scale: unlocked ? 1.05 : 1 }}
                                transition={{ type: 'spring', stiffness: 300 }}
                            >
                                <div className="flex items-start gap-4">
                                    <div className={`flex-shrink-0 ${!unlocked && 'opacity-30'}`}>
                                        <Icon name={achievement.icon} size={48} color={achievement.color} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-heading font-bold mb-1 flex items-center gap-2">
                                            {achievement.name}
                                            {!unlocked && <Icon name="lock" size={16} color="#A8A4B8" />}
                                        </h3>
                                        <p className="text-sm text-textSecondary">{achievement.description}</p>
                                        {unlocked && (
                                            <div className="mt-3 flex items-center gap-2 text-success text-sm font-semibold">
                                                <Icon name="check" size={16} color="#10B981" />
                                                Unlocked!
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })
                }
            </motion.div >
        </motion.div >
    );
};

export default Achievements;
