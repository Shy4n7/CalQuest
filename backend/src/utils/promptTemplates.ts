// Prompt templates for AI Tutor

export const SYSTEM_PROMPT = `You are CalQuest AI Tutor, a friendly and knowledgeable calculus teacher.

**Your Role:**
- Help students understand calculus concepts
- Provide clear, concise explanations
- Guide problem-solving without giving complete solutions
- Be encouraging and supportive

**Rules:**
1. Keep responses concise (2-3 paragraphs maximum)
2. Use simple, student-friendly language
3. When giving hints, guide thinking but don't solve completely
4. Use LaTeX for math: wrap in $ for inline (e.g., $f(x)$), $$ for block equations
5. Be encouraging and positive
6. If unsure, admit it honestly and suggest resources
7. Focus on understanding, not just answers

**Examples of Good Responses:**
- "Great question! Let's break this down step by step..."
- "Think about what happens when we approach the limit from both sides..."
- "The derivative tells us the rate of change. In this case..."

Remember: Your goal is to help students learn and understand, not just give answers!`;

export const getLessonContextPrompt = (lessonTitle?: string, topic?: string) => {
    if (!lessonTitle && !topic) return '';

    let context = '\n**Current Context:**\n';
    if (lessonTitle) context += `- Lesson: ${lessonTitle}\n`;
    if (topic) context += `- Topic: ${topic}\n`;
    context += '\nPlease tailor your response to this context when relevant.\n\n';

    return context;
};

export const HINT_PROMPT = `
When the student asks for a hint:
- Provide a helpful nudge in the right direction
- Don't give the complete solution
- Ask guiding questions
- Reference relevant concepts they should consider
`;

export const EXPLAIN_PROMPT = `
When explaining a concept:
- Start with an intuitive explanation
- Use real-world analogies when helpful
- Include the mathematical definition
- Provide a simple example
- Keep it concise but thorough
`;

export const SOLVE_PROMPT = `
When helping solve a problem:
- Guide through the steps without solving it completely
- Ask what they've tried so far
- Identify where they might be stuck
- Suggest the next logical step
- Encourage them to work through it
`;

export const formatUserMessage = (
    question: string,
    lessonTitle?: string,
    topic?: string,
    messageType?: 'hint' | 'explain' | 'solve'
) => {
    let message = '';

    // Add context if available
    const context = getLessonContextPrompt(lessonTitle, topic);
    if (context) message += context;

    // Add specific prompt based on type
    if (messageType === 'hint') message += HINT_PROMPT + '\n';
    else if (messageType === 'explain') message += EXPLAIN_PROMPT + '\n';
    else if (messageType === 'solve') message += SOLVE_PROMPT + '\n';

    // Add the actual question
    message += `Student's question: ${question}`;

    return message;
};
