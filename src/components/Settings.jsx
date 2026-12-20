import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import useAuthStore from '../store/authStore';
import { userAPI } from '../services/api';
import { cardVariants, staggerContainerVariants } from '../utils/animations';

const Settings = ({ onNavigate }) => {
    const { user: authUser, logout } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('Image size must be less than 5MB');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            // Convert to base64
            const reader = new FileReader();
            reader.onloadend = async () => {
                try {
                    const result = await userAPI.uploadAvatar(reader.result);
                    setMessage('Avatar updated successfully!');
                    setTimeout(() => setMessage(''), 3000);
                    // Refresh page to show new avatar
                    window.location.reload();
                } catch (err) {
                    setError(err.response?.data?.error || 'Failed to upload avatar');
                }
                setIsLoading(false);
            };
            reader.readAsDataURL(file);
        } catch (err) {
            setError('Failed to process image');
            setIsLoading(false);
        }
    };

    const handleDeleteAvatar = async () => {
        if (!confirm('Are you sure you want to remove your avatar?')) return;

        setIsLoading(true);
        try {
            await userAPI.deleteAvatar();
            setMessage('Avatar removed successfully!');
            setTimeout(() => setMessage(''), 3000);
            window.location.reload();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to remove avatar');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        if (!confirm('Are you sure you want to logout?')) return;
        await logout();
        onNavigate('dashboard');
    };

    return (
        <motion.div
            className="max-w-4xl mx-auto space-y-6"
            initial="hidden"
            animate="visible"
            variants={staggerContainerVariants}
        >
            {/* Header */}
            <motion.div variants={cardVariants} className="flex items-center justify-between">
                <h1 className="text-3xl font-heading font-bold">Settings</h1>
                <button
                    onClick={() => onNavigate('profile')}
                    className="text-textSecondary hover:text-primary transition-colors"
                >
                    ← Back to Profile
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

            {/* Account Settings */}
            <motion.div variants={cardVariants} className="glass-effect rounded-xl p-6">
                <div className="space-y-6">
                    <h2 className="text-xl font-bold mb-4">Account Settings</h2>

                    {/* Avatar Upload */}
                    <div>
                        <label className="block text-textSecondary text-sm mb-3">Profile Picture</label>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                {authUser?.avatar ? (
                                    <img
                                        src={authUser.avatar}
                                        alt={authUser.username}
                                        className="w-20 h-20 rounded-full object-cover border-2 border-primary"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center border-2 border-primary">
                                        <span className="text-2xl font-bold text-white">
                                            {authUser?.username?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleAvatarClick}
                                    disabled={isLoading}
                                    className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50"
                                >
                                    {isLoading ? 'Uploading...' : 'Upload New'}
                                </button>
                                {authUser?.avatar && (
                                    <button
                                        onClick={handleDeleteAvatar}
                                        disabled={isLoading}
                                        className="bg-error/20 hover:bg-error/30 text-error px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </div>
                        <p className="text-xs text-textSecondary mt-2">
                            Recommended: Square image, at least 400x400px, max 5MB
                        </p>
                    </div>

                    {/* Email (read-only) */}
                    <div>
                        <label className="block text-textSecondary text-sm mb-2">Email</label>
                        <input
                            type="email"
                            value={authUser?.email || ''}
                            disabled
                            className="w-full px-4 py-2 bg-surface/50 border border-textPrimary/20 rounded-lg text-textSecondary cursor-not-allowed"
                        />
                        <p className="text-xs text-textSecondary mt-1">Email cannot be changed</p>
                    </div>

                    {/* Danger Zone */}
                    <div className="border-t border-error/30 pt-6 mt-8">
                        <h3 className="text-lg font-bold text-error mb-4">Danger Zone</h3>
                        <button
                            onClick={handleLogout}
                            className="bg-error/20 hover:bg-error/30 text-error px-6 py-3 rounded-lg font-semibold transition-all"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Settings;
