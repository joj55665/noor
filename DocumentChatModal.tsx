import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  Bot,
  User,
  MessageSquare,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { ChatMessage, ArchiveItem } from '../../types';

interface DocumentChatModalProps {
  document: ArchiveItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentChatModal: React.FC<DocumentChatModalProps> = ({
  document,
  isOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document) {
      setMessages([
        {
          id: 'welcome-1',
          role: 'model',
          text: `مرحباً بك. أنا المساعد الذكي لمستند "${document.title}". يمكنك سؤالي عن أي تفاصيل، مبالغ، تواريخ، قرارات، أو استخلاص بنود من هذا المستند.`,
          timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [document]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen || !document) return null;

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputQuestion.trim() || isLoading) return;

    const userText = inputQuestion.trim();
    setInputQuestion('');

    const newMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/document-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentContext: `${document.title}\nالرقم المرجعي: ${document.referenceNumber || ''}\nالتاريخ: ${document.date}\nالملخص: ${document.summary}\nالمحتوى الكامل:\n${document.content}`,
          question: userText,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'فشلت الإجابة على السؤال.');
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        role: 'model',
        text: `عذراً، حدث خطأ: ${err.message || 'تعذر الاتصال بالخادم'}`,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col h-[600px] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 bg-linear-to-r from-slate-900 via-indigo-950 to-blue-950 text-white flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm font-cairo">
                  المساعد الذكي للمستند
                </h3>
                <span className="text-[10px] bg-blue-500/30 text-blue-200 px-2 py-0.5 rounded-full border border-blue-400/30">
                  تحليل فوري
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate max-w-md">
                {document.title}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggested Questions */}
        <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-[11px]">
          <span className="text-slate-500 font-semibold shrink-0">أسئلة شائعة:</span>
          {[
            'ما هي القرارات والتوصيات الرئيسية؟',
            'استخرج التواريخ والمواعيد النهائية',
            'ما هي المبالغ والتكاليف المذكورة؟',
          ].map((q, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputQuestion(q);
              }}
              className="bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 px-2.5 py-1 rounded-md border border-slate-200 shrink-0 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50">
          {messages.map((msg) => {
            const isModel = msg.role === 'model';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs ${
                  isModel ? 'items-start' : 'items-end flex-row-reverse'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isModel
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {isModel ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`relative p-3.5 rounded-2xl max-w-[82%] leading-relaxed ${
                    isModel
                      ? 'bg-white border border-slate-200 text-slate-800 shadow-xs'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  <p className="whitespace-pre-line text-justify">{msg.text}</p>
                  <div
                    className={`mt-1.5 flex items-center justify-between text-[10px] ${
                      isModel ? 'text-slate-400' : 'text-blue-200'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isModel && (
                      <button
                        onClick={() => handleCopyMessage(msg.id, msg.text)}
                        className="hover:text-slate-700 flex items-center gap-1"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === msg.id ? 'تم النسخ' : 'نسخ'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                <span className="text-[11px]">جاري قراءة وتحليل المستند...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            id="chat-document-input"
            type="text"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder="اطرح أي سؤال حول هذا المستند..."
            className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-slate-800 focus:bg-white focus:border-blue-500 outline-hidden font-medium"
          />
          <button
            id="chat-document-send-btn"
            type="submit"
            disabled={isLoading || !inputQuestion.trim()}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
