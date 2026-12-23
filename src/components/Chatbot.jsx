import { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Minus,
  Send,
  Trash2,
  Bot,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const SUGGESTED_QUESTIONS = [
  'How do I earn XP?',
  'How does CodeArena work?',
  'How do I upload notes?',
  'How does SkillBridge matching work?',
];

function getBotReply(query, state, derived) {
  const q = query.toLowerCase();

  if (q.includes('xp') || q.includes('achievement') || q.includes('badge')) {
    return `You currently have ${state.xp} XP and ${derived.achievements.filter((a) => a.unlocked).length}/${derived.achievements.length} badges unlocked. Earn +10 XP per StudySphere task, +20 XP per CodeArena problem, and +50 XP per ProjectHub milestone.`;
  }
  if (q.includes('codearena') || q.includes('error') || q.includes('compile') || q.includes('language')) {
    return `CodeArena has 420 problems across 14 topics and supports 12 languages via Judge0 CE. Use "Run Code" to test with custom stdin, and "Submit" to validate against all test cases. Compilation or runtime errors appear in the output panel below the editor.`;
  }
  if (q.includes('study') || q.includes('note') || q.includes('upload') || q.includes('task')) {
    return `In StudySphere, you can manage subjects, tasks (+10 XP), a deadline calendar, written notes, and uploaded files (PDF, DOCX, PPTX, TXT, PNG, JPG) stored locally in IndexedDB. You currently have ${derived.completedTasksCount}/${derived.totalTasksCount} tasks completed.`;
  }
  if (q.includes('skillbridge') || q.includes('match') || q.includes('peer')) {
    return `SkillBridge matches you with peers whose "Skills Offered" overlap with your "Skills Wanted" (and vice versa) from My Profile. You currently have ${derived.connectedCount} connected peer(s).`;
  }
  if (q.includes('project') || q.includes('hub')) {
    return `ProjectHub lets you create student projects, track status, and complete milestones (+50 XP each). You currently have ${state.projects.length} project(s).`;
  }
  if (q.includes('theme') || q.includes('setting')) {
    return `You can switch between 4 global themes (Midnight Violet, Ocean Blue, Emerald Green, Light Minimal) using the theme selector in the top bar or in Settings.`;
  }
  return `I'm the built-in DevSphere Assistant (rule-based, no external AI API). Ask me about StudySphere, CodeArena, SkillBridge, ProjectHub, XP & Achievements, or Themes!`;
}

export default function Chatbot() {
  const { state, derived } = useApp();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! I am the DevSphere Assistant. How can I help you navigate or level up today?',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = getBotReply(trimmed, state, derived);
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, sender: 'bot', text: reply },
      ]);
      setTyping(false);
    }, 350);
  };

  if (!open) {
    return (
      <button
        onClick={() => {
          setOpen(true);
          setMinimized(false);
        }}
        style={{ backgroundColor: 'var(--ds-primary)' }}
        className="fixed bottom-5 right-5 z-50 w-13 h-13 rounded-full text-white shadow-lg hover:scale-105 transition flex items-center justify-center cursor-pointer"
        aria-label="Open DevSphere Chatbot"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 w-80 sm:w-96 bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
      {/* Header */}
      <div
        style={{ backgroundColor: 'var(--ds-primary)' }}
        className="px-4 py-3 text-white flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          <div>
            <p className="text-sm font-bold leading-none">DevSphere Assistant</p>
            <p className="text-[10px] opacity-80">Built-in Guide</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() =>
              setMessages([
                {
                  id: 'welcome',
                  sender: 'bot',
                  text: 'Conversation cleared. How can I help?',
                },
              ])
            }
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            title="Clear conversation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMinimized((m) => !m)}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            title="Minimize"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          {/* Messages */}
          <div className="p-3 h-72 overflow-y-auto space-y-2.5 bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                  style={
                    m.sender === 'user'
                      ? { backgroundColor: 'var(--ds-primary)' }
                      : undefined
                  }
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="text-xs text-slate-400 italic px-1">
                Assistant is typing...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Questions */}
          <div className="px-3 py-2 border-t border-slate-200 bg-white flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about DevSphere..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--ds-primary)]"
            />
            <button
              type="submit"
              style={{ backgroundColor: 'var(--ds-primary)' }}
              className="p-2 rounded-xl text-white hover:opacity-90 cursor-pointer"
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
