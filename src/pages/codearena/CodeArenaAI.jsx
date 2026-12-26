import { useState } from 'react';
import { Bot, Send, Sparkles, Trash2 } from 'lucide-react';
import { askCodeArenaAI } from '../../utils/aiClient';

const QUICK_MODES = [
  { label: 'Explain Concept', mode: 'explain', prompt: 'Explain recursion vs iteration with a clear example.' },
  { label: 'Generate Practice Problem', mode: 'generate_problem', prompt: 'Generate an Easy Arrays practice problem with sample input/output.' },
  { label: 'Code Review Tips', mode: 'review', prompt: 'What are the top 5 clean-code practices for Python and C++?' },
];

export default function CodeArenaAI() {
  const [messages, setMessages] = useState([
    {
      id: 'init',
      role: 'assistant',
      text: 'Hello! I am your CodeArena AI Coding Assistant. Ask any programming question, request a practice problem, or paste code for review.',
    },
  ]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('Python');
  const [loading, setLoading] = useState(false);

  const send = async (text, mode = 'chat') => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    if (!text) setInput('');
    setLoading(true);

    try {
      const res = await askCodeArenaAI({
        mode,
        prompt: trimmed,
        language,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply || 'No response received.',
          code: res.suggestedCode || '',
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

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-11rem)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Bot className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            AI Coding Assistant
          </h1>
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            Standalone programming Q&amp;A, concept explanations, and practice problem generation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-3 py-1.5 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            {['Python', 'C', 'C++', 'Java', 'JavaScript'].map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              setMessages([
                { id: 'init', role: 'assistant', text: 'Conversation cleared. How can I help?' },
              ])
            }
            className="p-2 rounded-xl border hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--ds-border)' }}
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_MODES.map((q) => (
          <button
            key={q.label}
            onClick={() => send(q.prompt, q.mode)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs hover:opacity-85 cursor-pointer"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--ds-primary)' }} />
            {q.label}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div
        className="flex-1 rounded-2xl border p-4 overflow-y-auto space-y-3"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed space-y-2 ${
                m.role === 'user'
                  ? 'text-white'
                  : m.isError
                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  : 'border'
              }`}
              style={
                m.role === 'user'
                  ? { backgroundColor: 'var(--ds-primary)' }
                  : !m.isError
                  ? { backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }
                  : undefined
              }
            >
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.code && (
                <pre className="p-2.5 rounded-xl bg-black/30 font-mono text-[11px] overflow-x-auto">
                  {m.code}
                </pre>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <p className="text-xs italic" style={{ color: 'var(--ds-text-muted)' }}>
            Assistant is thinking...
          </p>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a coding question, paste a snippet, or request a hint..."
          className="flex-1 px-4 py-2.5 rounded-xl border text-sm"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 rounded-xl text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
}
