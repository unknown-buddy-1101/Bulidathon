import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Code2,
  Sparkles,
  FolderKanban,
  Trophy,
  Share2,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import BrightnessMenu from '../components/BrightnessMenu';
import Landing3DBackground from '../components/landing/Landing3DBackground';
import LandingChatbot from '../components/landing/LandingChatbot';

const FEATURES = [
  {
    icon: BookOpen,
    title: 'StudySphere',
    desc: 'Organise subjects, deadlines, study calendars, written notes, and uploaded study files in one place.',
    benefit: 'Stay ahead of coursework and earn XP for every completed task.',
  },
  {
    icon: Users,
    title: 'SkillBridge',
    desc: 'Discover peers with complementary skills and send or accept skill-exchange requests.',
    benefit: 'Learn faster by pairing with students who know what you want to learn.',
  },
  {
    icon: Code2,
    title: 'CodeArena',
    desc: 'Practise 420+ coding problems across 14 topics in 12 languages with real Judge0 execution.',
    benefit: 'Build real problem-solving confidence with instant test-case feedback.',
  },
  {
    icon: Sparkles,
    title: 'AI Growth Engine',
    desc: 'Receive transparent, rule-based recommendations driven by your live tasks, code, and projects.',
    benefit: 'Always know your highest-impact next step.',
  },
  {
    icon: FolderKanban,
    title: 'ProjectHub',
    desc: 'Create student projects, track milestones, and monitor team progress.',
    benefit: 'Turn ideas into completed portfolio projects.',
  },
  {
    icon: Trophy,
    title: 'Achievements',
    desc: 'Earn XP, maintain streaks, unlock badges, and climb the weekly leaderboard.',
    benefit: 'Stay motivated with measurable daily progress.',
  },
  {
    icon: Share2,
    title: 'Student Collaboration',
    desc: 'Connect with friends, form study groups, and collaborate on shared study materials.',
    benefit: 'Keep your study circle organised and accountable.',
  },
];

export default function LandingPage() {
  const { setDemoMode } = useAuth();
  const [highlightedFeature, setHighlightedFeature] = useState('');

  const scrollToFeature = (title) => {
    setHighlightedFeature(title);
    const el = document.getElementById(`feature-${title}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => setHighlightedFeature(''), 1800);
  };

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-x-hidden transition-colors duration-200"
      style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}
    >
      <Landing3DBackground />

      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between border-b backdrop-blur"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <Logo />

        <div className="flex items-center gap-3">
          <BrightnessMenu />

          <Link
            to="/signin"
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border hover:opacity-80 transition"
            style={{ borderColor: 'var(--ds-border)' }}
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            style={{ backgroundColor: 'var(--ds-primary)' }}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-white hover:opacity-90 transition"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 w-full px-4 sm:px-8 lg:px-16 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border"
            style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-primary)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>DevSphere – The Student Growth Ecosystem</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Learn smarter.{' '}
            <span style={{ color: 'var(--ds-primary)' }}>Grow together.</span>{' '}
            Prove your skills.
          </h1>

          <p className="text-base sm:text-lg max-w-2xl leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
            An all-in-one student productivity and developer platform combining coursework
            organisation, peer skill exchange, 12-language coding practice, and project
            tracking in one connected workspace.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/signup"
              style={{ backgroundColor: 'var(--ds-primary)' }}
              className="px-6 py-3 rounded-xl text-white font-semibold text-sm flex items-center gap-2 hover:opacity-90 transition shadow-md"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="px-6 py-3 rounded-xl border font-semibold text-sm hover:opacity-80 transition"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              Explore Features
            </a>
            <button
              type="button"
              onClick={() => setDemoMode(true)}
              className="px-5 py-3 rounded-xl text-sm font-medium underline cursor-pointer opacity-80 hover:opacity-100"
            >
              Try Demo Mode
            </button>
          </div>
        </div>

        {/* Modern 3D Layered Ecosystem Visual */}
        <div
          className="lg:col-span-5 relative flex items-center justify-center py-6"
          style={{ perspective: '1200px' }}
        >
          <div
            className="absolute w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, var(--ds-primary), var(--ds-secondary))',
            }}
          />
          <div
            className="relative grid grid-cols-2 gap-4 w-full max-w-md transition-all duration-500 hover:[transform:rotateY(0deg)_rotateX(0deg)]"
            style={{
              transform: 'rotateY(-14deg) rotateX(8deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {[
              { icon: Code2, title: 'CodeArena', sub: 'IDE, Judge0 & Learning Paths', color: '#6D5CE8', z: 'translateZ(24px)' },
              { icon: BookOpen, title: 'StudySphere', sub: 'Tasks, Notes & Groups', color: '#3B82F6', z: 'translateZ(10px)' },
              { icon: Users, title: 'SkillBridge', sub: 'Peer Skill Exchange', color: '#10B981', z: 'translateZ(12px)' },
              { icon: FolderKanban, title: 'ProjectHub', sub: 'Kanban, Teams & Milestones', color: '#F59E0B', z: 'translateZ(28px)' },
            ].map(({ icon: Icon, title, sub, color, z }) => (
              <button
                type="button"
                key={title}
                onClick={() => scrollToFeature(title)}
                className="text-left p-5 rounded-2xl border backdrop-blur-md transition-all duration-300 hover:-translate-y-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  borderColor: 'var(--ds-border)',
                  transform: z,
                  boxShadow: '0 20px 35px -10px rgba(0, 0, 0, 0.45)',
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white mb-3 shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${color}, var(--ds-secondary))` }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm">{title}</h3>
                <p className="text-xs mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  {sub}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="w-full px-4 sm:px-8 lg:px-16 py-16 border-t"
        style={{ borderColor: 'var(--ds-border)' }}
      >
        <div className="max-w-3xl mb-10">
          <h2 className="text-3xl font-bold tracking-tight">Everything You Need to Grow</h2>
          <p className="text-sm mt-2" style={{ color: 'var(--ds-text-muted)' }}>
            Seven integrated modules working together with shared XP, streaks, and recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, benefit }) => (
            <div
              key={title}
              id={`feature-${title}`}
              className="p-6 rounded-2xl border shadow-sm flex flex-col justify-between transition-all duration-300"
              style={{
                backgroundColor: 'var(--ds-surface)',
                borderColor:
                  highlightedFeature === title ? 'var(--ds-primary)' : 'var(--ds-border)',
                boxShadow:
                  highlightedFeature === title
                    ? '0 0 0 2px var(--ds-primary)'
                    : undefined,
              }}
            >
              <div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white mb-4"
                  style={{ backgroundColor: 'var(--ds-primary)' }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base mb-1.5">{title}</h3>
                <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--ds-text-muted)' }}>
                  {desc}
                </p>
              </div>
              <div className="pt-3 border-t flex items-center gap-2 text-xs font-medium" style={{ borderColor: 'var(--ds-border)' }}>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{benefit}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        className="w-full px-4 sm:px-8 lg:px-16 py-14 border-t"
        style={{ borderColor: 'var(--ds-border)' }}
      >
        <h2 className="text-2xl font-bold mb-6">How DevSphere Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { step: '01', title: 'Create Your Student Account', desc: 'Sign up with email or Google, set your skills, and pick your preferred theme.' },
            { step: '02', title: 'Study, Code & Collaborate', desc: 'Complete StudySphere tasks, solve CodeArena challenges, and connect on SkillBridge.' },
            { step: '03', title: 'Track Growth & Prove Skills', desc: 'Watch your Growth Score, XP, and Achievements update automatically.' },
          ].map((item) => (
            <div
              key={item.step}
              className="p-5 rounded-2xl border"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <span className="text-xs font-bold" style={{ color: 'var(--ds-primary)' }}>
                STEP {item.step}
              </span>
              <h3 className="font-bold text-base mt-1 mb-1.5">{item.title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        className="relative z-10 mt-auto px-4 sm:px-8 lg:px-16 py-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
        style={{
          backgroundColor: 'var(--ds-surface)',
          borderColor: 'var(--ds-border)',
          color: 'var(--ds-text-muted)',
        }}
      >
        <span>DevSphere – The Student Growth Ecosystem</span>
        <div className="flex items-center gap-4">
          <Link to="/signin" className="hover:underline">Sign In</Link>
          <Link to="/signup" className="hover:underline">Create Account</Link>
        </div>
      </footer>

      <LandingChatbot />
    </div>
  );
}
