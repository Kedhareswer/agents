'use client';

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { PlotPanel } from './plot-panel';
import type { PlotConfig } from '@/lib/data/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  plots?: PlotConfig[];
}

interface ChatPanelProps {
  datasetId: string;
}

export function ChatPanel({ datasetId }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          datasetId,
          sessionId,
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        throw new Error('Chat request failed');
      }

      const data = await response.json();
      
      if (!sessionId) {
        setSessionId(data.sessionId);
      }

      let plots: PlotConfig[] = [];
      if (data.message.toolCalls) {
        for (const toolCall of data.message.toolCalls) {
          if (toolCall.name === 'generate_plot') {
            try {
              const plotConfig = JSON.parse(toolCall.args.result || '{}');
              if (plotConfig.data) {
                plots.push(plotConfig);
              }
            } catch (e) {
              console.error('Failed to parse plot:', e);
            }
          }
        }
      }

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.message.content,
        plots: plots.length > 0 ? plots : undefined,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-2">👋 Hi! I'm your Data Science Copilot</p>
            <p className="text-sm">Ask me anything about your dataset or request visualizations!</p>
            <div className="mt-6 text-left max-w-md mx-auto space-y-2 text-sm">
              <p className="font-semibold">Try asking:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-600">
                <li>"What are the key characteristics of this dataset?"</li>
                <li>"Show me a histogram of [column name]"</li>
                <li>"What columns have the most missing values?"</li>
                <li>"How should I approach building a predictive model?"</li>
              </ul>
            </div>
          </div>
        )}

        {messages.map((message, idx) => (
          <div key={idx} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-3xl ${message.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100'} rounded-lg p-4`}>
              <div className="whitespace-pre-wrap">{message.content}</div>
              {message.plots && message.plots.length > 0 && (
                <div className="mt-4">
                  <PlotPanel plots={message.plots} />
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-4">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t p-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your data or request visualizations..."
            disabled={loading}
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
