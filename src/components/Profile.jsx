import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useAuthStore from '../store/authStore';
import { useUserStore } from '../store/userStore';
import { userAPI } from '../services/api';
import { Icon } from './icons';
import { cardVariants, staggerContainerVariants } from '../utils/animations';

const Profile = ({ onNavigate }) => {
    const { user: authUser } = useAuthStore();
    const { user, progress, achievements } = useUserStore();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        bio: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (authUser) {
            setFormData({
                username: authUser.username || '',
                bio: authUser.bio || '',
            });
        }
    }, [authUser]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        setIsLoading(true);
        setError('');
        setMessage('');

        try {
            const result = await userAPI.updateProfile(formData);
            setMessage('Profile updated successfully!');
            setIsEditing(false);

            // Update auth store with new data
            // Note: You may want to add an updateUser method to authStore
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            username: authUser?.username || '',
            bio: authUser?.bio || '',
        });
        setIsEditing(false);
        setError('');
    };

    if (!authUser) {
        return (
            <motion.div
                className="max-w-4xl mx-auto text-center py-20"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <Icon name="lock" size={64} color="#6B8DD6" className="mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-4">Login Required</h2>
                <p className="text-textSecondary mb-6">Please login to view your profile</p>
                <button
                    onClick={() => onNavigate('login')}
                    className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-semibold transition-all"
                >
                    Login
                </button>
            </motion.div>
        );
    }

    const safeUser = user || authUser;
    const safeProgress = progress || { percentComplete: 0 };
    const safeAchievements = achievements || [];

    return (
        <motion.div
            className="max-w-4xl mx-auto space-y-6"
            initial="hidden"
            animate="visible"
            variants={staggerContainerVariants}
        >
            {/* Header */}
            <motion.div variants={cardVariants} className="flex items-center justify-between">
                <h1 className="text-3xl font-heading font-bold">My Profile</h1>
                <button
                    onClick={() => onNavigate('settings')}
                    className="flex items-center gap-2 text-textSecondary hover:text-primary transition-colors"
                >
                    <Icon name="settings" size={20} />
                    Settings
                </button>
            </motion.div>

            {/* Messages */}
            {message && (
                <motion.div
                    className="bg-success/20 border border-success text-success px-4 py-3 rounded-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {message}
                </motion.div>
            )}

            {error && (
                <motion.div
                    className="bg-error/20 border border-error text-error px-4 py-3 rounded-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    {error}
                </motion.div>
            )}

            {/* Profile Card */}
            <motion.div variants={cardVariants} className="glass-effect rounded-xl p-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Avatar Section */}
                    <div className="flex flex-col items-center space-y-4">
                        <div className="relative">
                            {authUser.avatar ? (
                                <img
                                    src={authUser.avatar}
                                    alt={authUser.username}
                                    className="w-32 h-32 rounded-full object-cover border-4 border-primary"
                                />
                            ) : (
                                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center border-4 border-primary">
                                    <span className="text-4xl font-bold text-white">
                                        {authUser.username?.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => onNavigate('settings')}
                            className="text-sm text-primary hover:text-secondary transition-colors"
                        >
                            Change Avatar
                        </button>
                    </div>

                    {/* Info Section */}
                    <div className="flex-1 space-y-4">
                        {isEditing ? (
                            <>
                                <div>
                                    <label className="block text-textSecondary text-sm mb-2">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2 bg-background/50 border border-textPrimary/20 rounded-lg text-textPrimary focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="block text-textSecondary text-sm mb-2">Bio</label>
                                    <textarea
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                        rows={3}
                                        className="w-full px-4 py-2 bg-background/50 border border-textPrimary/20 rounded-lg text-textPrimary focus:outline-none focus:border-primary transition-colors resize-none"
                                        placeholder="Tell us about yourself..."
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleSave}
                                        disabled={isLoading}
                                        className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-semibold transition-all disabled:opacity-50"
                                    >
                                        {isLoading ? 'Saving...' : 'Save'}
                                    </button>
                                    <button
                                        onClick={handleCancel}
                                        className="bg-surface hover:bg-surfaceLight text-textPrimary px-6 py-2 rounded-lg font-semibold transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div>
                                    <h2 className="text-2xl font-bold text-textPrimary">{authUser.username}</h2>
                                    <p className="text-textSecondary">{authUser.email}</p>
                                </div>
                                {authUser.bio && (
                                    <p className="text-textPrimary">{authUser.bio}</p>
                                )}
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="text-primary hover:text-secondary transition-colors font-semibold"
                                >
                                    Edit Profile
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={cardVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-effect rounded-xl p-6 text-center">
                    <Icon name="star" size={32} color="#6B8DD6" className="mx-auto mb-2" />
                    <div className="text-2xl font-bold text-primary">{safeUser.xp || 0}</div>
                    <div className="text-sm text-textSecondary">Total XP</div>
                </div>
                <div className="glass-effect rounded-xl p-6 text-center">
                    <Icon name="trophy" size={32} color="#8B7EC8" className="mx-auto mb-2" />
                    <div className="text-2xl font-bold text-secondary">{safeUser.level || 1}</div>
                    <div className="text-sm text-textSecondary">Level</div>
                </div>
                <div className="glass-effect rounded-xl p-6 text-center">
                    <Icon name="flame" size={32} color="#E8A87C" className="mx-auto mb-2" />
                    <div className="text-2xl font-bold text-accent">{safeUser.streak || 0}</div>
                    <div className="text-sm text-textSecondary">Day Streak</div>
                </div>
                <div className="glass-effect rounded-xl p-6 text-center">
                    <Icon name="check" size={32} color="#7EC8A3" className="mx-auto mb-2" />
                    <div className="text-2xl font-bold text-success">{safeProgress.percentComplete || 0}%</div>
                    <div className="text-sm text-textSecondary">Complete</div>
                </div>
            </motion.div>

            {/* Achievements */}
            <motion.div variants={cardVariants} className="glass-effect rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Icon name="trophy" size={24} color="#E8A87C" />
                    Achievements ({safeAchievements.length})
                </h3>
                {safeAchievements.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {safeAchievements.slice(0, 8).map((achievement, index) => (
                            <div
                                key={index}
                                className="bg-surface/50 rounded-lg p-4 text-center hover:bg-surface transition-colors"
                            >
                                <div className="text-3xl mb-2">{achievement.icon || '🏆'}</div>
                                <div className="text-sm text-textPrimary font-semibold">{achievement.name}</div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-textSecondary text-center py-8">No achievements yet. Keep learning!</p>
                )}
                {safeAchievements.length > 8 && (
                    <button
                        onClick={() => onNavigate('achievements')}
                        className="mt-4 text-primary hover:text-secondary transition-colors font-semibold"
                    >
                        View All Achievements →
                    </button>
                )}
            </motion.div>
        </motion.div>
    );
};

export default Profile;
