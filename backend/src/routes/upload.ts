import express from 'express';
import { v2 as cloudinary } from 'cloudinary';
import prisma from '../services/prisma';
import { authenticate } from '../middleware/auth';
import { cacheDel } from '../services/redis';

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// POST /api/upload/avatar - Upload avatar image
router.post('/avatar', authenticate, async (req: any, res) => {
    try {
        const userId = req.userId;
        const { image } = req.body; // Base64 encoded image

        if (!image) {
            return res.status(400).json({ error: 'Image data is required' });
        }

        // Get current user
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Upload to Cloudinary
        const uploadResult = await cloudinary.uploader.upload(image, {
            folder: 'calquest/avatars',
            public_id: `user_${userId}`,
            overwrite: true,
            transformation: [
                { width: 400, height: 400, crop: 'fill', gravity: 'face' },
                { quality: 'auto', fetch_format: 'auto' },
            ],
        });

        // Update user avatar URL
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { avatar: uploadResult.secure_url },
            select: {
                id: true,
                username: true,
                avatar: true,
            },
        });

        // Clear cache
        await cacheDel(`user:profile:${user.username}`);

        res.json({
            message: 'Avatar uploaded successfully',
            avatar: uploadResult.secure_url,
            user: updatedUser,
        });
    } catch (error) {
        console.error('Avatar upload error:', error);
        res.status(500).json({ error: 'Failed to upload avatar' });
    }
});

// DELETE /api/upload/avatar - Remove avatar
router.delete('/avatar', authenticate, async (req: any, res) => {
    try {
        const userId = req.userId;

        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Delete from Cloudinary if exists
        if (user.avatar) {
            try {
                await cloudinary.uploader.destroy(`calquest/avatars/user_${userId}`);
            } catch (err) {
                console.error('Cloudinary delete error:', err);
            }
        }

        // Remove avatar from database
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { avatar: null },
            select: {
                id: true,
                username: true,
                avatar: true,
            },
        });

        // Clear cache
        await cacheDel(`user:profile:${user.username}`);

        res.json({
            message: 'Avatar removed successfully',
            user: updatedUser,
        });
    } catch (error) {
        console.error('Avatar delete error:', error);
        res.status(500).json({ error: 'Failed to remove avatar' });
    }
});

export default router;
