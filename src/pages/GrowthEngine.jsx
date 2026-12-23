import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Code2,
  Users,
  FolderKanban,
  ArrowRight,
  CheckCircle2,
  Target,
} from 'lucide-react';
import { CODING_CHALLENGES } from '../data/seedData';
import { useApp } from '../context/AppContext';

export default function GrowthEngine() {
  const { state, derived } = useApp();
  const todayStr = new Date().toISOString().split('T')[0];

  const recommendations = useMemo(() => {
    const recs = [];

    // 1. Overdue or High-Priority Study Tasks
    const overdueTasks = state.tasks.filter(
      (t) => !t.completed && t.deadline && t.deadline < todayStr
    );
    const highTasks = state.tasks.filter(
      (t) => !t.completed && t.priority === 'High'
    );

    if (overdueTasks.length > 0) {
      recs.push({
        id: 'rec-overdue',
        category: 'Study Prioritisation',
        title: `Clear ${overdueTasks.length} overdue study task(s)`,
        reason: `You have "${overdueTasks[0].title}" past its deadline (${overdueTasks[0].deadline}). Completing it earns +10 XP.`,
        link: '/study',
        cta: 'Open StudySphere',
        icon: BookOpen,
        color: 'text-red-600 bg-red-50',
      });
    } else if (highTasks.length > 0) {
      recs.push({
        id: 'rec-high',
        category: 'Study Prioritisation',
        title: `Focus on High-Priority: ${highTasks[0].title}`,
        reason: `Scheduled for ${highTasks[0].deadline}. Stay ahead of your coursework.`,
        link: '/study',
        cta: 'View Task',
        icon: BookOpen,
        color: 'text-amber-600 bg-amber-50',
      });
    }

    // 2. Coding Practice Recommendation
    const nextChallenge = CODING_CHALLENGES.find(
      (c) => !state.solvedChallenges.includes(c.id)
    );
    if (nextChallenge) {
      recs.push({
        id: 'rec-code',
        category: 'Coding Practice',
        title: `Solve "${nextChallenge.title}" (${nextChallenge.language})`,
        reason: `${nextChallenge.difficulty} level challenge. Solving it awards +20 XP and boosts your Growth Score.`,
        link: '/codearena',
        cta: 'Open CodeArena',
        icon: Code2,
        color: 'text-blue-600 bg-blue-50',
      });
    }

    // 3. SkillBridge Complementary Match
    const mySkills = state.profile.skills.map((s) => s.toLowerCase());
    const myWanted = state.profile.skillsWanted.map((s) => s.toLowerCase());
    const matchStudent = state.students.find(
      (st) =>
        st.status === 'none' &&
        st.skillsOffered.some((sk) => myWanted.includes(sk.toLowerCase())) &&
        st.skillsWanted.some((sk) => mySkills.includes(sk.toLowerCase()))
    );
    if (matchStudent) {
      recs.push({
        id: 'rec-skill',
        category: 'SkillBridge Match',
        title: `Connect with ${matchStudent.name}`,
        reason: `Offers ${matchStudent.skillsOffered.join(', ')} and wants ${matchStudent.skillsWanted.join(', ')}.`,
        link: '/skillbridge',
        cta: 'View Match',
        icon: Users,
        color: 'text-violet-600 bg-violet-50',
      });
    }

    // 4. ProjectHub Milestone
    const activeProj = state.projects.find((p) =>
      p.tasks.some((t) => !t.completed)
    );
    if (activeProj) {
      const nextMilestone = activeProj.tasks.find((t) => !t.completed);
      recs.push({
        id: 'rec-proj',
        category: 'Project Milestone',
        title: `Complete "${nextMilestone.title}"`,
        reason: `Part of "${activeProj.title}". Completing a project milestone awards +50 XP.`,
        link: '/projects',
        cta: 'Open ProjectHub',
        icon: FolderKanban,
        color: 'text-emerald-600 bg-emerald-50',
      });
    }

    return recs;
  }, [state, todayStr]);

  const roadmapSteps = [
    {
      title: 'Foundation: Complete 3 Study Tasks',
      done: derived.completedTasksCount >= 3,
      progress: `${Math.min(derived.completedTasksCount, 3)} / 3 tasks`,
    },
    {
      title: 'Problem Solver: Solve 3 CodeArena Challenges',
      done: derived.solvedCount >= 3,
      progress: `${Math.min(derived.solvedCount, 3)} / 3 challenges`,
    },
    {
      title: 'Collaborator: Connect with 2 Peers on SkillBridge',
      done: derived.connectedCount >= 2,
      progress: `${Math.min(derived.connectedCount, 2)} / 2 connections`,
    },
    {
      title: 'Builder: Complete 1 ProjectHub Milestone',
      done: derived.completedMilestones >= 1,
      progress: `${Math.min(derived.completedMilestones, 1)} / 1 milestone`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#6D5CE8]" />
            AI Growth Engine
          </h2>
          <p className="text-sm text-slate-500">
            Transparent rule-based recommendations driven by your live StudySphere, CodeArena, SkillBridge, and ProjectHub data.
          </p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-sm font-semibold text-slate-900">
          Growth Score: <span className="text-[#6D5CE8]">{derived.growthScore}/100</span>
        </div>
      </div>

      {/* Next Recommended Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {recommendations.map((rec) => {
          const Icon = rec.icon;
          return (
            <div
              key={rec.id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className={`p-2 rounded-xl ${rec.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {rec.category}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 text-base mb-1.5">
                  {rec.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {rec.reason}
                </p>
              </div>
              <Link
                to={rec.link}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D5CE8] hover:underline"
              >
                <span>{rec.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Personal Growth Roadmap */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-[#6D5CE8]" />
          Personal Growth Roadmap & Milestones
        </h3>
        <div className="space-y-3">
          {roadmapSteps.map((step, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                step.done
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 ${
                    step.done ? 'text-emerald-500' : 'text-slate-300'
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    step.done ? 'text-emerald-900' : 'text-slate-800'
                  }`}
                >
                  {step.title}
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {step.progress}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
