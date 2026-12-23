import { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Profile() {
  const { state, derived, updateProfile } = useApp();
  const [form, setForm] = useState({
    name: state.profile.name,
    avatar: state.profile.avatar,
    course: state.profile.course,
    semester: state.profile.semester,
    bio: state.profile.bio,
    skills: state.profile.skills.join(', '),
    skillsWanted: state.profile.skillsWanted.join(', '),
    interests: state.profile.interests.join(', '),
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const parseList = (str) =>
      str
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    updateProfile({
      name: form.name.trim() || state.profile.name,
      avatar: form.avatar.trim().slice(0, 2).toUpperCase() || 'DS',
      course: form.course.trim(),
      semester: form.semester.trim(),
      bio: form.bio.trim(),
      skills: parseList(form.skills),
      skillsWanted: parseList(form.skillsWanted),
      interests: parseList(form.interests),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
        <p className="text-sm text-slate-500">
          Your skills and interests directly power SkillBridge complementary matching.
        </p>
      </div>

      {/* Profile Summary */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6D5CE8] to-[#3B82F6] text-white text-xl font-bold flex items-center justify-center">
            {state.profile.avatar}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{state.profile.name}</h3>
            <p className="text-sm text-slate-500">
              {state.profile.course} • {state.profile.semester}
            </p>
          </div>
        </div>
        <div className="flex gap-4 text-center">
          <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Solved</p>
            <p className="text-lg font-bold text-slate-900">{derived.solvedCount}</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Projects</p>
            <p className="text-lg font-bold text-slate-900">{state.projects.length}</p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500">Total XP</p>
            <p className="text-lg font-bold text-[#6D5CE8]">{state.xp}</p>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Avatar Initials
            </label>
            <input
              type="text"
              maxLength={2}
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm uppercase"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Course
            </label>
            <input
              type="text"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Semester
            </label>
            <input
              type="text"
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Short Biography
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Skills Offered (comma-separated, synced with SkillBridge)
          </label>
          <input
            type="text"
            value={form.skills}
            onChange={(e) => setForm({ ...form, skills: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Skills Wanted (comma-separated, synced with SkillBridge)
          </label>
          <input
            type="text"
            value={form.skillsWanted}
            onChange={(e) => setForm({ ...form, skillsWanted: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Interests (comma-separated)
          </label>
          <input
            type="text"
            value={form.interests}
            onChange={(e) => setForm({ ...form, interests: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="py-2.5 px-5 rounded-xl bg-[#6D5CE8] hover:bg-[#5b4bc4] text-white text-sm font-medium flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
          {saved && (
            <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Profile saved to localStorage!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
