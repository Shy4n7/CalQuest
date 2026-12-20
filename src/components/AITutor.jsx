import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Icon } from './icons';
import useTutorStore from '../store/tutorStore';
import useAuthStore from '../store/authStore';
import useAITutor from '../hooks/useAITutor';

const AITutor = () => {
    const { isOpen, closeTutor, currentLesson, usageStats } = useTutorStore();
    const { isAuthenticated } = useAuthStore();
    const { messages, isLoading, error, askQuestion, clearHistory } = useAITutor(currentLesson);

    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const question = inputValue.trim();
        setInputValue('');

        try {
            await askQuestion(question);
        } catch (err) {
            // Error is handled in the hook
        }
    };

    const handleClearHistory = async () => {
        if (confirm('Clear all conversation history?')) {
            await clearHistory();
        }
    };

    if (!isAuthenticated || !isOpen) {
        return null;
    }

    const { limit } = usageStats;
    const isUnlimited = limit > 1000;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeTutor}
            >
                <motion.div
                    className="w-full max-w-3xl h-[600px] bg-surface border border-textPrimary/20 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary to-secondary p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                <Icon name="star" size={24} color="white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">AI Tutor</h2>
                                <p className="text-sm text-white/80">
                                    {isUnlimited ? 'Unlimited questions ∞' : 'Ask me anything!'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleClearHistory}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                title="Clear conversation"
                            >
                                <Icon name="x" size={20} color="white" />
                            </button>
                            <button
                                onClick={closeTutor}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                title="Close"
                            >
                                <Icon name="x" size={24} color="white" />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.length === 0 && (
                            <div className="text-center text-textSecondary py-12">
                                <Icon name="star" size={48} color="currentColor" className="mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-semibold mb-2">Ask me anything about calculus!</p>
                                <p className="text-sm">I can explain concepts, provide hints, and guide you through problems.</p>
                            </div>
                        )}

                        {messages.map((message, index) => (
                            <MessageBubble key={index} message={message} />
                        ))}

                        {isLoading && (
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0">
                                    <Icon name="star" size={16} color="white" />
                                </div>
                                <div className="bg-surfaceLight rounded-2xl rounded-tl-none p-4">
                                    <div className="flex gap-1">
                                        <motion.div
                                            className="w-2 h-2 bg-textSecondary rounded-full"
                                            animate={{ y: [0, -8, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                        />
                                        <motion.div
                                            className="w-2 h-2 bg-textSecondary rounded-full"
                                            animate={{ y: [0, -8, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                                        />
                                        <motion.div
                                            className="w-2 h-2 bg-textSecondary rounded-full"
                                            animate={{ y: [0, -8, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="bg-error/20 border border-error text-error rounded-lg p-3 text-sm">
                                {error}
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSubmit} className="p-4 border-t border-textPrimary/10">
                        <div className="flex gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Ask a question about calculus..."
                                className="flex-1 bg-surfaceLight border border-textPrimary/20 rounded-lg px-4 py-3 text-textPrimary placeholder-textSecondary focus:outline-none focus:border-primary transition-colors"
                                disabled={isLoading}
                            />
                            <button
                                type="submit"
                                disabled={!inputValue.trim() || isLoading}
                                className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Send
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

// Message Bubble Component
const MessageBubble = ({ message }) => {
    const isUser = message.role === 'user';

    return (
        <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser
                    ? 'bg-gradient-to-br from-accent to-accent/80'
                    : 'bg-gradient-to-br from-primary to-secondary'
                }`}>
                <Icon name={isUser ? 'user' : 'star'} size={16} color="white" />
            </div>

            {/* Message Content */}
            <div className={`max-w-[80%] rounded-2xl p-4 ${isUser
                    ? 'bg-accent/20 rounded-tr-none'
                    : 'bg-surfaceLight rounded-tl-none'
                }`}>
                <div className="prose prose-invert prose-sm max-w-none">
                    <MarkdownContent content={message.content} />
                </div>
            </div>
        </div>
    );
};

// Markdown Content with LaTeX support
const MarkdownContent = ({ content }) => {
    return (
        <ReactMarkdown
            components={{
                code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                        <SyntaxHighlighter
                            style={vscDarkPlus}
                            language={match[1]}
                            PreTag="div"
                            {...props}
                        >
                            {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                    ) : (
                        <code className={className} {...props}>
                            {children}
                        </code>
                    );
                }
            }}
        >
            {content}
        </ReactMarkdown>
    );
};

export default AITutor;
