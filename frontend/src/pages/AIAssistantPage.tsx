import { useState, useRef, useEffect } from 'react';
import { Bot, SendHorizontal, FileText, Sparkles, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/types';

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => crypto.randomUUID());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "What should Reliance Industries do for LODR compliance?",
    "Show all pending high-risk tasks across all departments",
    "What documents are required for Insider Trading regulations?",
    "Compare LODR and Insider Trading obligations",
    "What are the penalties for non-compliance with Buyback regulations?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initial welcome message
  useEffect(() => {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        content: 'Hello! I am your SEBI ImpactOS AI Assistant. I can help you understand regulations, analyze compliance workflows, and predict operational impacts. How can I assist you today?',
        citations: [],
        confidence: undefined,
        session_id: sessionId,
        created_at: new Date().toISOString()
      }
    ]);
  }, [sessionId]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      citations: [],
      confidence: undefined,
      session_id: sessionId,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await api.assistant.chat({ message: text, session_id: sessionId });
      
      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: res.response,
        citations: res.citations || [],
        confidence: res.confidence,
        session_id: sessionId,
        created_at: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'I apologize, but I encountered an error while processing your request. Please try again later.',
        citations: [],
        confidence: undefined,
        session_id: sessionId,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const MessageBubble = ({ message }: { message: ChatMessage }) => {
    const isUser = message.role === 'user';
    const [showCitations, setShowCitations] = useState(false);

    return (
      <div className={cn("flex w-full mb-6", isUser ? "justify-end" : "justify-start")}>
        <div className={cn("flex max-w-[85%] gap-4", isUser ? "flex-row-reverse" : "flex-row")}>
          <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm",
            isUser ? "bg-primary-600 text-white" : "bg-gradient-to-br from-primary-500 to-indigo-600 text-white"
          )}>
            {isUser ? <span className="text-sm font-semibold">U</span> : <Bot className="w-4 h-4" />}
          </div>
          
          <div className="flex flex-col gap-2 min-w-0">
            <div className={cn(
              "px-5 py-3.5 rounded-2xl whitespace-pre-wrap text-[15px] leading-relaxed shadow-sm",
              isUser 
                ? "bg-primary-600 text-white rounded-tr-none" 
                : "bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-surface-100 rounded-tl-none"
            )}>
              {message.content}
            </div>
            
            {/* Metadata (Assistant only) */}
            {!isUser && ((message.citations && message.citations.length > 0) || message.confidence !== undefined) && (
              <div className="flex flex-col gap-2 px-1">
                {message.confidence && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-surface-500">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    AI Confidence: <span className={message.confidence > 0.8 ? "text-emerald-500" : "text-amber-500"}>
                      {Math.round(message.confidence * 100)}%
                    </span>
                  </div>
                )}
                
                {message.citations && message.citations.length > 0 && (
                  <div className="mt-1 bg-surface-50 dark:bg-surface-900/50 rounded-lg overflow-hidden border border-surface-200 dark:border-surface-700/50">
                    <button 
                      onClick={() => setShowCitations(!showCitations)}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                    >
                      <span className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /> Sources & Citations ({message.citations.length})</span>
                      {showCitations ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {showCitations && (
                      <div className="px-3 pb-3 pt-1 border-t border-surface-200 dark:border-surface-700/50">
                        <ul className="space-y-1.5 mt-2">
                          {message.citations.map((cite, i) => (
                            <li key={i} className="text-xs text-surface-600 dark:text-surface-300 flex items-start gap-1.5">
                              <div className="w-1 h-1 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                              <span>{cite}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-6rem)] -mt-6 -mx-8 flex bg-surface-50 dark:bg-surface-950 overflow-hidden relative">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative z-10 max-w-4xl mx-auto w-full border-x border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-sm">
        {/* Header */}
        <div className="h-16 px-6 border-b border-surface-200 dark:border-surface-800 flex items-center justify-between shrink-0 bg-white/80 dark:bg-surface-900/80 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-surface-900 dark:text-white leading-tight">AI Compliance Assistant</h2>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online
              </p>
            </div>
          </div>
          <button className="text-sm font-medium text-surface-500 hover:text-primary-600 transition-colors">
            Clear Chat
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <MessageBubble message={msg} />
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex w-full mb-6 justify-start"
              >
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 px-5 py-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-primary-500/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-primary-500/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-primary-500/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-surface-50 dark:bg-surface-950 border-t border-surface-200 dark:border-surface-800 shrink-0">
          <div className="relative max-w-4xl mx-auto flex items-end gap-2 bg-white dark:bg-surface-900 border border-surface-300 dark:border-surface-700 rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-primary-500/30 focus-within:border-primary-500 transition-all">
            <textarea
              className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-2.5 px-3 text-surface-900 dark:text-white placeholder-surface-400 text-[15px]"
              placeholder="Ask about regulations, tasks, or impact..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="mb-1 p-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <SendHorizontal className="w-5 h-5" />
            </button>
          </div>
          <p className="text-center text-xs text-surface-400 mt-3">
            AI can make mistakes. Consider verifying critical compliance information.
          </p>
        </div>
      </div>

      {/* Right Sidebar - Context Panel */}
      <div className="hidden lg:flex flex-col w-80 bg-white dark:bg-surface-900 border-l border-surface-200 dark:border-surface-800 shrink-0 overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4 text-surface-900 dark:text-white">
            <Sparkles className="w-5 h-5 text-primary-500" />
            <h3 className="font-bold">Suggested Questions</h3>
          </div>
          <div className="space-y-3">
            {suggestedQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                disabled={isLoading}
                className="w-full text-left p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-sm text-surface-700 dark:text-surface-300 transition-all disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="mt-10">
            <div className="flex items-center gap-2 mb-4 text-surface-900 dark:text-white">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold">Capabilities</h3>
            </div>
            <ul className="space-y-3 text-sm text-surface-600 dark:text-surface-400">
              <li className="flex gap-2"><span className="text-primary-500">✓</span> Explain complex SEBI clauses</li>
              <li className="flex gap-2"><span className="text-primary-500">✓</span> Map obligations to workflows</li>
              <li className="flex gap-2"><span className="text-primary-500">✓</span> Identify missing compliance evidence</li>
              <li className="flex gap-2"><span className="text-primary-500">✓</span> Predict operational impact of drafts</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
