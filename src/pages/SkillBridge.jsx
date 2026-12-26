import { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  Check,
  X,
  Sparkles,
  Users,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SkillBridge() {
  const {
    state,
    sendConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
  } = useApp();

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [tab, setTab] = useState('discover'); // 'discover' | 'connected' | 'pending'

  const allSkills = useMemo(() => {
    const set = new Set();
    state.students.forEach((s) => {
      s.skillsOffered.forEach((sk) => set.add(sk));
      s.skillsWanted.forEach((sk) => set.add(sk));
    });
    return ['All', ...Array.from(set)];
  }, [state.students]);

  const getMatchInfo = (student) => {
    const mySkills = state.profile.skills.map((s) => s.toLowerCase());
    const myWanted = state.profile.skillsWanted.map((s) => s.toLowerCase());

    const theyWantWhatIOffer = student.skillsWanted.filter((s) =>
      mySkills.includes(s.toLowerCase())
    );
    const theyOfferWhatIWant = student.skillsOffered.filter((s) =>
      myWanted.includes(s.toLowerCase())
    );

    const isComplementary =
      theyWantWhatIOffer.length > 0 && theyOfferWhatIWant.length > 0;
    const isPartial =
      theyWantWhatIOffer.length > 0 || theyOfferWhatIWant.length > 0;

    return {
      isComplementary,
      isPartial,
      theyWantWhatIOffer,
      theyOfferWhatIWant,
    };
  };

  const filteredStudents = useMemo(() => {
    const q = search.toLowerCase();
    return state.students.filter((s) => {
      if (tab === 'connected' && s.status !== 'connected') return false;
      if (
        tab === 'pending' &&
        s.status !== 'pending_sent' &&
        s.status !== 'pending_received'
      )
        return false;

      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q) ||
        s.skillsOffered.some((sk) => sk.toLowerCase().includes(q)) ||
        s.skillsWanted.some((sk) => sk.toLowerCase().includes(q));

      const matchesSkill =
        skillFilter === 'All' ||
        s.skillsOffered.includes(skillFilter) ||
        s.skillsWanted.includes(skillFilter);

      return matchesSearch && matchesSkill;
    });
  }, [state.students, search, skillFilter, tab]);

  const connectedCount = state.students.filter((s) => s.status === 'connected').length;
  const pendingCount = state.students.filter(
    (s) => s.status === 'pending_sent' || s.status === 'pending_received'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">SkillBridge</h2>
          <p className="text-sm text-slate-500">
            Exchange skills with peers. Complementary matches are calculated from your{' '}
            <span className="font-medium text-slate-700">My Profile</span> skills.
          </p>
        </div>

        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start">
          {[
            { id: 'discover', label: 'Discover', icon: Sparkles },
            { id: 'connected', label: `Connected (${connectedCount})`, icon: Users },
            { id: 'pending', label: `Pending (${pendingCount})`, icon: Clock },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              title={label}
              aria-label={label}
              className={`group relative flex items-center justify-center p-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                tab === id
                  ? 'bg-[#6D5CE8] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span
                className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-lg px-2 py-0.5 text-[11px] font-medium opacity-0 shadow-md transition-opacity group-hover:opacity-100 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  color: 'var(--ds-text)',
                  borderColor: 'var(--ds-border)',
                }}
              >
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students by name, course, or skill..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
          />
        </div>
        <select
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
        >
          {allSkills.map((sk) => (
            <option key={sk} value={sk}>
              {sk === 'All' ? 'All Skills' : sk}
            </option>
          ))}
        </select>
      </div>

      {/* Student Cards */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center text-slate-500 text-sm">
          No students found in this view.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStudents.map((student) => {
            const match = getMatchInfo(student);
            return (
              <div
                key={student.id}
                className={`bg-white rounded-2xl p-5 border shadow-sm flex flex-col justify-between transition ${
                  match.isComplementary
                    ? 'border-[#6D5CE8] ring-1 ring-[#6D5CE8]/20'
                    : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#6D5CE8] to-[#3B82F6] text-white font-bold text-sm flex items-center justify-center shrink-0">
                        {student.avatar}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 text-sm">
                          {student.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {student.course} • {student.semester}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                      Demo Profile
                    </span>
                  </div>

                  {match.isComplementary && (
                    <div className="mb-3 px-3 py-1.5 rounded-lg bg-violet-50 border border-violet-200 text-violet-700 text-xs font-medium flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Complementary Skill Match!</span>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                    {student.bio}
                  </p>

                  <div className="space-y-2.5 mb-4">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                        Skills Offered
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {student.skillsOffered.map((sk) => (
                          <span
                            key={sk}
                            className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                              match.theyOfferWhatIWant.includes(sk)
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                        Skills Wanted
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {student.skillsWanted.map((sk) => (
                          <span
                            key={sk}
                            className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                              match.theyWantWhatIOffer.includes(sk)
                                ? 'bg-violet-100 text-violet-800 border border-violet-300'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-slate-100">
                  {student.status === 'none' && (
                    <button
                      onClick={() => sendConnectionRequest(student.id)}
                      className="w-full py-2 px-3 rounded-xl bg-[#6D5CE8] hover:bg-[#5b4bc4] text-white text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Send Connection Request</span>
                    </button>
                  )}

                  {student.status === 'pending_sent' && (
                    <div className="w-full py-2 px-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium text-center">
                      Request Sent (Pending)
                    </div>
                  )}

                  {student.status === 'pending_received' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptConnectionRequest(student.id)}
                        className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => rejectConnectionRequest(student.id)}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}

                  {student.status === 'connected' && (
                    <div className="w-full py-2 px-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium text-center">
                      Connected
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
