import { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Minus,
  Send,
  Trash2,
  Sparkles,
  Compass,
  AlertCircle,
} from 'lucide-react';

const LANDING_AI_URL = import.meta.env.VITE_LANDING_AI_URL || '/api/landing-ai';

const SUGGESTED_QUESTIONS = [
  'What is DevSphere and how does it work?',
  'What can I do in StudySphere and CodeArena?',
  'How do SkillBridge, ProjectHub, and XP work?',
  'Explain recursion in simple terms',
];

export default function LandingChatbot() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [mode, setMode] = useState('guide'); // 'guide' | 'general'
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hi! I am the DevSphere AI Assistant. Ask me about DevSphere modules (Website Guide) or any programming & general topic.',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendMessage = async (textOverride) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (textOverride === undefined) setInput('');
    setLoading(true);

    try {
      const res = await fetch(LANDING_AI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          prompt: trimmed,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      if (!res.ok) {
        let detail = '';
        try {
          const errJson = await res.json();
          detail = errJson.error || errJson.message || '';
        } catch {
          detail = '';
        }
        throw new Error(
          detail ||
            `AI service unavailable (HTTP ${res.status}). Configure GEMINI_API_KEY in Firebase Functions (/api/landing-ai) to enable live responses.`
        );
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'No response generated.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text: err.message,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setMinimized(false);
        }}
        aria-label="Open DevSphere AI Chatbot"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-2xl text-white shadow-2xl flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
          boxShadow: '0 12px 30px rgba(109, 92, 232, 0.45)',
        }}
      >
        <span
          className="absolute inset-0 rounded-2xl animate-ping opacity-20 pointer-events-none"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        />
        <Bot className="w-6 h-6 relative z-10" />
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-5 right-5 z-40 w-[calc(100vw-2rem)] sm:w-96 rounded-2xl border shadow-2xl backdrop-blur-xl overflow-hidden flex flex-col transition-all duration-200"
      style={{
        backgroundColor: 'var(--ds-surface)',
        borderColor: 'var(--ds-border)',
        color: 'var(--ds-text)',
      }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 text-white flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
        }}
      >
        <div className="flex items-center gap-2.5">
          <Bot className="w-5 h-5" />
          <div>
            <p className="text-sm font-bold leading-none">DevSphere AI</p>
            <p className="text-[10px] opacity-85 mt-0.5">
              {mode === 'guide' ? 'Website Guide' : 'General AI Assistant'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setMessages([
                {
                  id: 'welcome',
                  role: 'assistant',
                  text: 'Chat cleared. Ask me anything about DevSphere or any general topic!',
                },
              ])
            }
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            title="Clear chat"
            aria-label="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            title={minimized ? 'Expand' : 'Minimise'}
            aria-label={minimized ? 'Expand chat' : 'Minimise chat'}
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            title="Close"
            aria-label="Close chat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          {/* Mode Switcher */}
          <div
            className="px-3 py-2 border-b flex gap-1.5 text-xs"
            style={{ borderColor: 'var(--ds-border)', backgroundColor: 'var(--ds-surface-alt)' }}
          >
            <button
              type="button"
              onClick={() => setMode('guide')}
              className={`flex-1 py-1.5 px-2.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                mode === 'guide' ? 'text-white' : 'opacity-75'
              }`}
              style={mode === 'guide' ? { backgroundColor: 'var(--ds-primary)' } : undefined}
            >
              <Compass className="w-3.5 h-3.5" />
              Website Guide
            </button>
            <button
              type="button"
              onClick={() => setMode('general')}
              className={`flex-1 py-1.5 px-2.5 rounded-lg font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                mode === 'general' ? 'text-white' : 'opacity-75'
              }`}
              style={mode === 'general' ? { backgroundColor: 'var(--ds-primary)' } : undefined}
            >
              <Sparkles className="w-3.5 h-3.5" />
              General AI
            </button>
          </div>

          {/* Messages */}
          <div className="h-72 overflow-y-auto p-3 space-y-2.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'text-white'
                      : m.isError
                      ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-start gap-2'
                      : 'border'
                  }`}
                  style={
                    m.role === 'user'
                      ? { backgroundColor: 'var(--ds-primary)' }
                      : !m.isError
                      ? {
                          backgroundColor: 'var(--ds-surface-alt)',
                          borderColor: 'var(--ds-border)',
                        }
                      : undefined
                  }
                >
                  {m.isError && <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{m.text}</span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div
                  className="px-3.5 py-2 rounded-2xl border text-xs opacity-75"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  Typing...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length <= 2 && (
            <div
              className="px-3 py-2 border-t flex flex-wrap gap-1.5"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="text-[11px] px-2.5 py-1 rounded-full border hover:opacity-80 cursor-pointer text-left"
                  style={{
                    backgroundColor: 'var(--ds-surface-alt)',
                    borderColor: 'var(--ds-border)',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 border-t flex gap-2"
            style={{ borderColor: 'var(--ds-border)' }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === 'guide'
                  ? 'Ask about DevSphere modules...'
                  : 'Ask any general or coding question...'
              }
              className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-3 py-2 rounded-xl text-white cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: 'var(--ds-primary)' }}
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
