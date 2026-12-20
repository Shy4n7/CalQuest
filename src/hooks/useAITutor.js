import { useState, useEffect, useCallback } from 'react';
import { aiAPI } from '../services/api';
import useTutorStore from '../store/tutorStore';
import useAuthStore from '../store/authStore';

export const useAITutor = (lessonId = null) => {
    const { isAuthenticated } = useAuthStore();
    const {
        messages,
        setMessages,
        addMessage,
        setLoading,
        setError,
        updateRemainingQuestions,
        setUsageStats,
        isLoading,
        error
    } = useTutorStore();

    // Load conversation history on mount
    useEffect(() => {
        if (isAuthenticated) {
            loadHistory();
            loadUsage();
        }
    }, [isAuthenticated, lessonId]);

    const loadHistory = async () => {
        try {
            const data = await aiAPI.getHistory(lessonId);
            setMessages(data.messages || []);
        } catch (err) {
            console.error('Failed to load history:', err);
        }
    };

    const loadUsage = async () => {
        try {
            const data = await aiAPI.getUsage();
            setUsageStats(data);
        } catch (err) {
            console.error('Failed to load usage:', err);
        }
    };

    const askQuestion = useCallback(async (question, context = {}) => {
        if (!question.trim()) return;

        setLoading(true);
        setError(null);

        // Add user message immediately
        const userMessage = {
            role: 'user',
            content: question,
            timestamp: new Date().toISOString()
        };
        addMessage(userMessage);

        try {
            const response = await aiAPI.askQuestion(question, {
                lessonId,
                context
            });

            // Add AI response
            const aiMessage = {
                role: 'assistant',
                content: response.answer,
                timestamp: new Date().toISOString()
            };
            addMessage(aiMessage);

            // Update remaining questions
            if (response.remainingQuestions !== undefined) {
                updateRemainingQuestions(response.remainingQuestions);
            }

            return response;
        } catch (err) {
            const errorMessage = err.response?.data?.error || 'Failed to get response. Please try again.';
            setError(errorMessage);

            // Remove the user message if request failed
            setMessages(messages.filter(m => m !== userMessage));

            throw err;
        } finally {
            setLoading(false);
        }
    }, [lessonId, messages]);

    const clearHistory = useCallback(async () => {
        try {
            await aiAPI.clearHistory(lessonId);
            setMessages([]);
        } catch (err) {
            console.error('Failed to clear history:', err);
            setError('Failed to clear conversation');
        }
    }, [lessonId]);

    return {
        messages,
        isLoading,
        error,
        askQuestion,
        clearHistory,
        loadHistory,
        loadUsage
    };
};

export default useAITutor;
