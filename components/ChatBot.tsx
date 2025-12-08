import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, X, Bot, User } from 'lucide-react';
import { ChatMessage, SpeciesInfo } from '../types';
import { sendMessage, initializeChat } from '../services/geminiService';

interface ChatBotProps {
  plantContext: SpeciesInfo | null;
  onClose: () => void;
}

export const ChatBot: React.FC<ChatBotProps> = ({ plantContext, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat when component mounts or context changes
    initializeChat(plantContext || undefined);
    
    // Add initial greeting
    const greeting = plantContext 
      ? `Veig que t'interessa: **${plantContext.commonName}**. Com et puc ajudar amb el seu cultiu o rol ecològic?` 
      : "Hola! Sóc Botanica. Pregunta'm qualsevol cosa sobre el teu hort, fongs o permacultura!";
      
    setMessages([{
      id: 'init',
      role: 'model',
      text: greeting,
      timestamp: Date.now()
    }]);
  }, [plantContext]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const stream = await sendMessage(userMsg.text);
      
      const modelMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: modelMsgId,
        role: 'model',
        text: '', // Start empty
        timestamp: Date.now()
      }]);

      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === modelMsgId ? { ...msg, text: fullText } : msg
        ));
      }
    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Ho sento, hi ha hagut un error. Si us plau, torna-ho a intentar.",
        timestamp: Date.now()
      }]);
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

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden">
      {/* Header */}
      <div className="bg-emerald-600 p-4 flex justify-between items-center shadow-md z-10">
        <div className="flex items-center space-x-3 text-white">
          <div className="p-2 bg-emerald-500 rounded-lg">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base">Assistent Botanica</h3>
            {plantContext && <p className="text-xs text-emerald-100 truncate max-w-[150px]">{plantContext.commonName}</p>}
          </div>
        </div>
        <button onClick={onClose} className="text-emerald-100 hover:text-white p-1 hover:bg-emerald-500 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50 scrollbar-hide">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-sm
              ${msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-br-none' 
                : 'bg-white text-stone-800 border border-stone-100 rounded-bl-none'}
            `}>
              {msg.role === 'user' ? (
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2 prose-strong:text-emerald-700 prose-ul:my-1">
                   <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-stone-100 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-stone-200">
        <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-transparent transition-all shadow-inner">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escriu la teva pregunta..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm sm:text-base text-stone-800 placeholder-stone-400"
            disabled={isLoading}
          />
          <button 
            onClick={handleSend} 
            disabled={!input.trim() || isLoading}
            className="p-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};