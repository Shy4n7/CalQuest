import { GoogleGenerativeAI } from '@google/generative-ai';
import { SYSTEM_PROMPT, formatUserMessage } from '../utils/promptTemplates';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    systemInstruction: SYSTEM_PROMPT
});

export interface AskTutorParams {
    question: string;
    lessonTitle?: string;
    topic?: string;
    messageType?: 'hint' | 'explain' | 'solve';
    conversationHistory?: Array<{ role: string; content: string }>;
}

export interface TutorResponse {
    answer: string;
    error?: string;
}

/**
 * Ask the AI tutor a question
 */
export async function askTutor(params: AskTutorParams): Promise<TutorResponse> {
    try {
        const { question, lessonTitle, topic, messageType, conversationHistory = [] } = params;

        // Format the user message with context
        const formattedQuestion = formatUserMessage(question, lessonTitle, topic, messageType);

        // Build conversation history for context
        const chat = model.startChat({
            history: conversationHistory.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.content }]
            }))
        });

        // Send message and get response
        const result = await chat.sendMessage(formattedQuestion);
        const response = await result.response;
        const answer = response.text();

        return { answer };
    } catch (error: any) {
        console.error('Gemini API Error:', error);

        // Handle specific error cases
        if (error.message?.includes('API key')) {
            return {
                answer: '',
                error: 'AI Tutor is not configured. Please contact support.'
            };
        }

        if (error.message?.includes('quota') || error.message?.includes('limit')) {
            return {
                answer: '',
                error: 'AI Tutor is temporarily unavailable due to high demand. Please try again later.'
            };
        }

        return {
            answer: '',
            error: 'Sorry, I encountered an error. Please try again.'
        };
    }
}

/**
 * Test the Gemini API connection
 */
export async function testConnection(): Promise<boolean> {
    try {
        const result = await model.generateContent('Hello! Just testing the connection.');
        const response = await result.response;
        return !!response.text();
    } catch (error) {
        console.error('Gemini connection test failed:', error);
        return false;
    }
}

/**
 * Check if Gemini is properly configured
 */
export function isConfigured(): boolean {
    return !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 0;
}
