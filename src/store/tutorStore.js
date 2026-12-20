import { create } from 'zustand';

const useTutorStore = create((set) => ({
    // State
    isOpen: false,
    messages: [],
    currentLesson: null,
    usageStats: {
        questionsToday: 0,
        totalQuestions: 0,
        limit: 10,
        remainingQuestions: 10
    },
    isLoading: false,
    error: null,

    // Actions
    openTutor: () => set({ isOpen: true, error: null }),

    closeTutor: () => set({ isOpen: false }),

    toggleTutor: () => set((state) => ({ isOpen: !state.isOpen, error: null })),

    setCurrentLesson: (lessonId) => set({ currentLesson: lessonId }),

    addMessage: (message) => set((state) => ({
        messages: [...state.messages, message]
    })),

    setMessages: (messages) => set({ messages }),

    clearMessages: () => set({ messages: [] }),

    setLoading: (isLoading) => set({ isLoading }),

    setError: (error) => set({ error }),

    setUsageStats: (stats) => set({ usageStats: stats }),

    updateRemainingQuestions: (remaining) => set((state) => ({
        usageStats: {
            ...state.usageStats,
            remainingQuestions: remaining,
            questionsToday: state.usageStats.limit - remaining
        }
    }))
}));

export default useTutorStore;
