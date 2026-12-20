import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { askTutor, isConfigured } from '../services/gemini';

const router = express.Router();
const prisma = new PrismaClient();

const AI_DAILY_LIMIT = parseInt(process.env.AI_DAILY_LIMIT || '10');

/**
 * POST /api/ai/ask
 * Ask the AI tutor a question
 */
router.post('/ask', authenticate, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { question, lessonId, context } = req.body;

        if (!question || typeof question !== 'string') {
            return res.status(400).json({ error: 'Question is required' });
        }

        // Check if AI is configured
        if (!isConfigured()) {
            return res.status(503).json({ error: 'AI Tutor is not available at this time' });
        }

        // Get or create usage record
        let usage = await prisma.aIUsage.findUnique({
            where: { userId }
        });

        if (!usage) {
            usage = await prisma.aIUsage.create({
                data: {
                    userId,
                    questionsToday: 0,
                    totalQuestions: 0
                }
            });
        }

        // Check if daily reset is needed (24 hours)
        const now = new Date();
        const hoursSinceReset = (now.getTime() - usage.lastResetAt.getTime()) / (1000 * 60 * 60);

        if (hoursSinceReset >= 24) {
            usage = await prisma.aIUsage.update({
                where: { userId },
                data: {
                    questionsToday: 0,
                    lastResetAt: now
                }
            });
        }

        // Check daily limit
        if (usage.questionsToday >= AI_DAILY_LIMIT) {
            return res.status(429).json({
                error: `Daily limit of ${AI_DAILY_LIMIT} questions reached. Try again tomorrow!`,
                remainingQuestions: 0
            });
        }

        // Get conversation history
        const conversation = await prisma.aIConversation.findFirst({
            where: { userId, lessonId: lessonId || null },
            orderBy: { updatedAt: 'desc' }
        });

        let conversationHistory: Array<{ role: string; content: string }> = [];
        if (conversation) {
            try {
                conversationHistory = JSON.parse(conversation.messages);
            } catch (e) {
                conversationHistory = [];
            }
        }

        // Ask the AI tutor
        const response = await askTutor({
            question,
            lessonTitle: context?.lessonTitle,
            topic: context?.topic,
            messageType: context?.messageType,
            conversationHistory
        });

        if (response.error) {
            return res.status(500).json({ error: response.error });
        }

        // Update conversation history
        const newMessages = [
            ...conversationHistory,
            { role: 'user', content: question, timestamp: new Date().toISOString() },
            { role: 'assistant', content: response.answer, timestamp: new Date().toISOString() }
        ];

        if (conversation) {
            await prisma.aIConversation.update({
                where: { id: conversation.id },
                data: { messages: JSON.stringify(newMessages) }
            });
        } else {
            await prisma.aIConversation.create({
                data: {
                    userId,
                    lessonId: lessonId || null,
                    messages: JSON.stringify(newMessages)
                }
            });
        }

        // Update usage stats
        await prisma.aIUsage.update({
            where: { userId },
            data: {
                questionsToday: usage.questionsToday + 1,
                totalQuestions: usage.totalQuestions + 1
            }
        });

        res.json({
            answer: response.answer,
            remainingQuestions: AI_DAILY_LIMIT - (usage.questionsToday + 1)
        });
    } catch (error) {
        console.error('AI ask error:', error);
        res.status(500).json({ error: 'Failed to get response from AI tutor' });
    }
});

/**
 * GET /api/ai/history
 * Get conversation history for current lesson
 */
router.get('/history', authenticate, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { lessonId } = req.query;

        const conversation = await prisma.aIConversation.findFirst({
            where: {
                userId,
                lessonId: lessonId ? String(lessonId) : null
            },
            orderBy: { updatedAt: 'desc' }
        });

        if (!conversation) {
            return res.json({ messages: [] });
        }

        let messages = [];
        try {
            messages = JSON.parse(conversation.messages);
        } catch (e) {
            messages = [];
        }

        res.json({ messages });
    } catch (error) {
        console.error('AI history error:', error);
        res.status(500).json({ error: 'Failed to get conversation history' });
    }
});

/**
 * DELETE /api/ai/history
 * Clear conversation history
 */
router.delete('/history', authenticate, async (req, res) => {
    try {
        const userId = req.user!.id;
        const { lessonId } = req.query;

        await prisma.aIConversation.deleteMany({
            where: {
                userId,
                lessonId: lessonId ? String(lessonId) : null
            }
        });

        res.json({ message: 'Conversation history cleared' });
    } catch (error) {
        console.error('AI clear history error:', error);
        res.status(500).json({ error: 'Failed to clear conversation history' });
    }
});

/**
 * GET /api/ai/usage
 * Get usage statistics
 */
router.get('/usage', authenticate, async (req, res) => {
    try {
        const userId = req.user!.id;

        let usage = await prisma.aIUsage.findUnique({
            where: { userId }
        });

        if (!usage) {
            usage = await prisma.aIUsage.create({
                data: {
                    userId,
                    questionsToday: 0,
                    totalQuestions: 0
                }
            });
        }

        // Check if reset is needed
        const now = new Date();
        const hoursSinceReset = (now.getTime() - usage.lastResetAt.getTime()) / (1000 * 60 * 60);

        if (hoursSinceReset >= 24) {
            usage = await prisma.aIUsage.update({
                where: { userId },
                data: {
                    questionsToday: 0,
                    lastResetAt: now
                }
            });
        }

        res.json({
            questionsToday: usage.questionsToday,
            totalQuestions: usage.totalQuestions,
            limit: AI_DAILY_LIMIT,
            remainingQuestions: AI_DAILY_LIMIT - usage.questionsToday,
            resetsAt: new Date(usage.lastResetAt.getTime() + 24 * 60 * 60 * 1000).toISOString()
        });
    } catch (error) {
        console.error('AI usage error:', error);
        res.status(500).json({ error: 'Failed to get usage statistics' });
    }
});

export default router;
