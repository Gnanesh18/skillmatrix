import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, User, Bot, Sparkles, Loader2 } from 'lucide-react';
import { Card } from '../components/ui';
import { GoogleGenerativeAI } from '@google/generative-ai';

type Message = {
  id: string;
  role: 'user' | 'model';
  content: string;
};

export function Chatbot() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      content: "Hello! I'm your AI Mentor. I can review your resume, help you prep for interviews, or suggest learning paths. What would you like to focus on today?"
    }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "Review my latest resume",
    "How do I prepare for a React interview?",
    "What are my skill gaps for a Senior Dev role?",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    // Build the full updated message list synchronously before any API call
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Gemini requires history to be strictly alternating user→model, starting with user.
      // We skip the static greeting (id='1') and exclude the new message being sent now.
      const conversationSoFar = updatedMessages
        .filter(m => m.id !== '1')   // remove static AI greeting
        .slice(0, -1);               // exclude the current user message (sent via sendMessage)

      // Build strictly alternating pairs starting with 'user'
      const apiHistory: { role: string; parts: { text: string }[] }[] = [];
      let expectRole: 'user' | 'model' = 'user';
      for (const m of conversationSoFar) {
        if (m.role === expectRole && m.content.trim()) {
          apiHistory.push({ role: m.role, parts: [{ text: m.content }] });
          expectRole = expectRole === 'user' ? 'model' : 'user';
        }
      }

      // Create a fresh client each call so the API key from env is always current
      const ai = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');
      const chatModel = ai.getGenerativeModel({
        model: 'gemini-2.5-flash-lite',
        systemInstruction:
          'You are an AI Mentor for a tech learning platform called SkillMatrix. ' +
          'You help users with career guidance, resume reviews, interview preparation, ' +
          'skill gap analysis, and personalized learning roadmaps for software development roles. ' +
          'Be concise, professional, and encouraging.',
        generationConfig: { maxOutputTokens: 4096 },
      });

      const chat = chatModel.startChat({ history: apiHistory });
      const result = await chat.sendMessageStream(text);

      // Add an empty model bubble then stream text into it
      const responseId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, { id: responseId, role: 'model', content: '' }]);
      setIsLoading(false);

      let fullText = '';
      for await (const chunk of result.stream) {
        fullText += chunk.text();
        setMessages(prev =>
          prev.map(m => (m.id === responseId ? { ...m, content: fullText } : m))
        );
      }

    } catch (error: any) {
      console.error('Gemini API error:', error);
      setIsLoading(false);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'model',
          content: "I'm sorry, I encountered an error connecting to my AI core. Please try again in a moment.",
        },
      ]);
    }
  };

  return (
    <div className="py-8 h-[calc(100vh-4rem)] flex flex-col">
      <div className="mb-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-neon-green/10 flex items-center justify-center border border-neon-green/30 shadow-neon-green relative">
          <Bot className="w-6 h-6 text-neon-green" />
          <div className="absolute top-0 right-0 w-3 h-3 bg-neon-green rounded-full border-2 border-dark-900"></div>
        </div>
        <div>
          <h1 className="text-2xl font-bold font-poppins">AI Mentor</h1>
          <p className="text-text-secondary text-sm">Always online to help you grow.</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden relative">
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {messages.map((msg, index) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, x: msg.role === 'model' ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index === messages.length - 1 ? 0 : 0 }}
              className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'model' ? 'bg-neon-green/20' : 'bg-dark-700'}`}>
                {msg.role === 'model' ? <Bot className="w-4 h-4 text-neon-green" /> : <User className="w-4 h-4 text-text-secondary" />}
              </div>
              <div className={`border rounded-2xl p-4 text-sm text-text-primary whitespace-pre-wrap ${msg.role === 'model' ? 'bg-dark-800 border-dark-border rounded-tl-sm' : 'bg-neon-green/10 border-neon-green/20 rounded-tr-sm'}`}>
                <p>{msg.content}</p>
              </div>
            </motion.div>
          ))}

           {/* AI Typing Indicator */}
           {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4 max-w-[80%]"
            >
              <div className="w-8 h-8 rounded-full bg-neon-green/20 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-neon-green" />
              </div>
              <div className="bg-dark-800 border border-dark-border rounded-2xl rounded-tl-sm p-4 py-5 flex items-center gap-1.5">
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 bg-neon-green rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-neon-green rounded-full" />
                <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-neon-green rounded-full" />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-dark-border bg-dark-900/50 backdrop-blur-md">
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {suggestions.map((s, i) => (
              <button 
                key={i} 
                onClick={() => handleSend(s)}
                disabled={isLoading}
                className="whitespace-nowrap px-4 py-2 rounded-xl bg-dark-800 border border-dark-border text-xs text-text-secondary hover:text-neon-green hover:border-neon-green/50 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3" />
                {s}
              </button>
            ))}
          </div>
          <div className="relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything..."
              disabled={isLoading}
              className="w-full bg-dark-800 border border-dark-border rounded-xl py-3 pl-4 pr-12 text-text-primary focus:outline-none focus:border-neon-green focus:ring-1 focus:ring-neon-green transition-all disabled:opacity-50"
            />
            <button 
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-text-secondary hover:text-neon-green transition-colors disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
