import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Edit3,
  Save,
  X,
  Camera,
  Eye,
  Lock,
  Globe,
  Users,
  GraduationCap,
  Code2,
  Briefcase,
  Link2,
  Plus,
  Trash2,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Zap,
  Trophy,
  BookOpen,
  FolderKanban,
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

function parseList(str) {
  return (str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function Profile() {
  const { user } = useAuth();
  const { state, derived, updateProfile } = useApp();

  const [mode, setMode] = useState('overview'); // 'overview' | 'edit' | 'preview'
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const buildFormFromProfile = (p) => ({
    name: p.name || '',
    username: p.username || user?.email?.split('@')[0] || 'student',
    avatar: p.avatar || 'DS',
    photoURL: p.photoURL || '',
    coverURL: p.coverURL || '',
    email: p.email || user?.email || '',
    phone: p.phone || '',
    showContactInfo: p.showContactInfo || false,
    location: p.location || '',
    spokenLanguages: (p.spokenLanguages || ['English']).join(', '),
    website: p.website || '',
    bio: p.bio || '',
    college: p.college || '',
    course: p.course || '',
    department: p.department || '',
    semester: p.semester || '',
    graduationYear: p.graduationYear || '',
    subjectsOfInterest: (p.subjectsOfInterest || []).join(', '),
    academicAchievements: (p.academicAchievements || []).join(', '),
    programmingLanguages: (p.programmingLanguages || []).join(', '),
    skills: (p.skills || []).join(', '),
    skillsWanted: (p.skillsWanted || []).join(', '),
    tools: (p.tools || []).join(', '),
    softSkills: (p.softSkills || []).join(', '),
    interests: (p.interests || []).join(', '),
    githubUrl: p.githubUrl || '',
    linkedinUrl: p.linkedinUrl || '',
    otherSocialUrl: p.otherSocialUrl || '',
    visibility: p.visibility || 'logged_in_students', // 'everyone' | 'logged_in_students' | 'private'
    externalProjects: p.externalProjects || [],
  });

  const [form, setForm] = useState(() => buildFormFromProfile(state.profile));
  const [newExtProj, setNewExtProj] = useState({
    title: '',
    description: '',
    tech: '',
    githubUrl: '',
    liveUrl: '',
  });

  // Load extended profile from Firestore when signed in
  useEffect(() => {
    if (!user?.uid) return;
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        if (snap.exists() && snap.data()?.extendedProfile) {
          const merged = { ...state.profile, ...snap.data().extendedProfile };
          updateProfile(merged);
          setForm(buildFormFromProfile(merged));
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const completionPct = useMemo(() => {
    const checks = [
      form.name,
      form.username,
      form.bio,
      form.college,
      form.course,
      form.semester,
      form.skills,
      form.programmingLanguages,
      form.githubUrl || form.linkedinUrl || form.website,
      form.location,
    ];
    const filled = checks.filter((c) => Boolean((c || '').trim())).length;
    return Math.round((filled / checks.length) * 100);
  }, [form]);

  const handleImageUpload = (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, [field]: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddExternalProject = () => {
    if (!newExtProj.title.trim()) return;
    setForm((prev) => ({
      ...prev,
      externalProjects: [
        ...prev.externalProjects,
        { id: `ext-${Date.now()}`, ...newExtProj },
      ],
    }));
    setNewExtProj({ title: '', description: '', tech: '', githubUrl: '', liveUrl: '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    const updates = {
      name: form.name.trim() || state.profile.name,
      username: form.username.trim() || 'student',
      avatar: form.avatar.trim().slice(0, 2).toUpperCase() || 'DS',
      photoURL: form.photoURL,
      coverURL: form.coverURL,
      email: form.email.trim(),
      phone: form.phone.trim(),
      showContactInfo: Boolean(form.showContactInfo),
      location: form.location.trim(),
      spokenLanguages: parseList(form.spokenLanguages),
      website: form.website.trim(),
      bio: form.bio.trim(),
      college: form.college.trim(),
      course: form.course.trim(),
      department: form.department.trim(),
      semester: form.semester.trim(),
      graduationYear: form.graduationYear.trim(),
      subjectsOfInterest: parseList(form.subjectsOfInterest),
      academicAchievements: parseList(form.academicAchievements),
      programmingLanguages: parseList(form.programmingLanguages),
      skills: parseList(form.skills),
      skillsWanted: parseList(form.skillsWanted),
      tools: parseList(form.tools),
      softSkills: parseList(form.softSkills),
      interests: parseList(form.interests),
      githubUrl: form.githubUrl.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
      otherSocialUrl: form.otherSocialUrl.trim(),
      visibility: form.visibility,
      externalProjects: form.externalProjects,
    };

    try {
      updateProfile(updates);
      if (user?.uid) {
        await setDoc(
          doc(db, 'users', user.uid),
          { name: updates.name, extendedProfile: updates },
          { merge: true }
        );
      }
      setMode('overview');
      setStatusMsg('Profile saved successfully.');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch {
      setStatusMsg('Saved locally (Firestore sync unavailable).');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm(buildFormFromProfile(state.profile));
    setMode('overview');
  };

  const isPreview = mode === 'preview';
  const completedProjects = state.projects.filter((p) => p.status === 'Completed').length;

  return (
    <div className="w-full space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">My Profile</h2>
          <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
            Profile completion: <strong>{completionPct}%</strong> · Visibility:{' '}
            <strong>
              {form.visibility === 'everyone'
                ? 'Everyone'
                : form.visibility === 'logged_in_students'
                ? 'DevSphere Students'
                : 'Private'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {statusMsg && (
            <span className="text-xs text-emerald-400 flex items-center gap-1 mr-2">
              <CheckCircle2 className="w-3.5 h-3.5" /> {statusMsg}
            </span>
          )}
          {mode !== 'edit' ? (
            <>
              <button
                onClick={() => setMode(isPreview ? 'overview' : 'preview')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
              >
                <Eye className="w-4 h-4" />
                {isPreview ? 'Exit Public Preview' : 'Public Preview'}
              </button>
              <button
                onClick={() => setMode('edit')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                <Edit3 className="w-4 h-4" />
                Edit Profile
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Full-Width Cover + Profile Header */}
      <div
        className="rounded-2xl border overflow-hidden shadow-sm"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <div
          className="h-40 sm:h-48 relative bg-cover bg-center"
          style={{
            backgroundImage: form.coverURL
              ? `url(${form.coverURL})`
              : 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
          }}
        >
          {mode === 'edit' && (
            <>
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="absolute right-4 bottom-4 px-3 py-1.5 rounded-xl bg-black/60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" /> Change Cover
              </button>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, 'coverURL')}
              />
            </>
          )}
        </div>

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex items-end gap-4">
              <div className="relative w-24 h-24 rounded-2xl border-4 overflow-hidden flex items-center justify-center text-white text-2xl font-bold shadow-lg"
                style={{
                  borderColor: 'var(--ds-surface)',
                  background: 'linear-gradient(135deg, var(--ds-primary), var(--ds-secondary))',
                }}
              >
                {form.photoURL ? (
                  <img src={form.photoURL} alt={form.name} className="w-full h-full object-cover" />
                ) : (
                  form.avatar
                )}
                {mode === 'edit' && (
                  <>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 hover:opacity-100 transition cursor-pointer"
                      title="Upload profile picture"
                    >
                      <Camera className="w-5 h-5 text-white" />
                    </button>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, 'photoURL')}
                    />
                  </>
                )}
              </div>

              <div className="pt-2">
                <h3 className="text-xl font-bold">{form.name}</h3>
                <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                  @{form.username} · {form.college || 'DevSphere Student'} · {form.course} ({form.semester})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span
                className="px-3 py-1.5 rounded-xl border font-semibold"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                {state.xp} XP
              </span>
              <span
                className="px-3 py-1.5 rounded-xl border font-semibold"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                {derived.solvedCount} Solved
              </span>
              <span
                className="px-3 py-1.5 rounded-xl border font-semibold"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                {state.projects.length} Projects
              </span>
            </div>
          </div>

          {form.bio && mode !== 'edit' && (
            <p className="text-sm mt-4 max-w-3xl leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
              {form.bio}
            </p>
          )}
        </div>
      </div>

      {/* OVERVIEW / PUBLIC PREVIEW MODE */}
      {mode !== 'edit' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Personal, Academic, Social */}
          <div className="space-y-6">
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold">Personal Information</h4>
              {form.location && (
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 opacity-60" /> {form.location}
                </p>
              )}
              {(!isPreview || form.showContactInfo) && (
                <>
                  {form.email && (
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 opacity-60" /> {form.email}
                    </p>
                  )}
                  {form.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 opacity-60" /> {form.phone}
                    </p>
                  )}
                </>
              )}
              {isPreview && !form.showContactInfo && (
                <p className="flex items-center gap-2 opacity-65">
                  <Lock className="w-3.5 h-3.5" /> Contact details are private
                </p>
              )}
              <p>
                <strong>Languages:</strong> {form.spokenLanguages || 'English'}
              </p>
            </div>

            <div
              className="rounded-2xl p-5 border space-y-2 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold flex items-center gap-2">
                <GraduationCap className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
                Academic Details
              </h4>
              <p><strong>College:</strong> {form.college || '—'}</p>
              <p><strong>Course:</strong> {form.course || '—'}</p>
              <p><strong>Department:</strong> {form.department || '—'}</p>
              <p><strong>Semester / Year:</strong> {form.semester || '—'}</p>
              <p><strong>Graduation:</strong> {form.graduationYear || '—'}</p>
              {form.subjectsOfInterest && (
                <p><strong>Subjects:</strong> {form.subjectsOfInterest}</p>
              )}
              {form.academicAchievements && (
                <p><strong>Achievements:</strong> {form.academicAchievements}</p>
              )}
            </div>

            <div
              className="rounded-2xl p-5 border space-y-2 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold flex items-center gap-2">
                <Link2 className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
                Social &amp; Portfolio Links
              </h4>
              {[
                { label: 'GitHub', url: form.githubUrl },
                { label: 'LinkedIn', url: form.linkedinUrl },
                { label: 'Website', url: form.website },
                { label: 'Other', url: form.otherSocialUrl },
              ]
                .filter((l) => l.url)
                .map((l) => (
                  <a
                    key={l.label}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block hover:underline truncate"
                    style={{ color: 'var(--ds-primary)' }}
                  >
                    {l.label}: {l.url}
                  </a>
                ))}
              {!form.githubUrl && !form.linkedinUrl && !form.website && !form.otherSocialUrl && (
                <p style={{ color: 'var(--ds-text-muted)' }}>No social links added yet.</p>
              )}
            </div>
          </div>

          {/* Right 2 Columns: Skills, DevSphere Activity, Projects */}
          <div className="lg:col-span-2 space-y-6">
            {/* DevSphere Activity */}
            <div
              className="rounded-2xl p-5 border space-y-3"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold">DevSphere Activity</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}>
                  <Zap className="w-4 h-4 text-emerald-400 mb-1" />
                  <p className="font-bold text-base">{state.xp} XP</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>Total XP</p>
                </div>
                <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}>
                  <Trophy className="w-4 h-4 text-amber-400 mb-1" />
                  <p className="font-bold text-base">{derived.achievements.filter((a) => a.unlocked).length}</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>Badges</p>
                </div>
                <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}>
                  <BookOpen className="w-4 h-4 text-sky-400 mb-1" />
                  <p className="font-bold text-base">{derived.completedTasksCount}</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>Study Tasks</p>
                </div>
                <div className="p-3 rounded-xl border" style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}>
                  <FolderKanban className="w-4 h-4 text-violet-400 mb-1" />
                  <p className="font-bold text-base">{completedProjects}</p>
                  <p style={{ color: 'var(--ds-text-muted)' }}>Completed Projects</p>
                </div>
              </div>
            </div>

            {/* Skills & Interests */}
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold flex items-center gap-2">
                <Code2 className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
                Skills &amp; Interests
              </h4>
              {[
                { label: 'Programming Languages', items: parseList(form.programmingLanguages) },
                { label: 'Technical Skills (SkillBridge Offered)', items: parseList(form.skills) },
                { label: 'Tools & Technologies', items: parseList(form.tools) },
                { label: 'Soft Skills', items: parseList(form.softSkills) },
                { label: 'Areas of Interest', items: parseList(form.interests) },
              ].map(
                (group) =>
                  group.items.length > 0 && (
                    <div key={group.label}>
                      <p className="font-semibold mb-1.5" style={{ color: 'var(--ds-text-muted)' }}>
                        {group.label}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="px-2.5 py-1 rounded-full border"
                            style={{
                              backgroundColor: 'var(--ds-surface-alt)',
                              borderColor: 'var(--ds-border)',
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
              )}
            </div>

            {/* Projects & Portfolio */}
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold flex items-center gap-2">
                <Briefcase className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
                Projects &amp; Portfolio
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.projects.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl border"
                    style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                  >
                    <p className="font-bold text-sm">{p.title}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                      {p.category} · {p.status}
                    </p>
                    <p className="mt-1.5">{p.description}</p>
                  </div>
                ))}
                {form.externalProjects.map((ep) => (
                  <div
                    key={ep.id}
                    className="p-3.5 rounded-xl border"
                    style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
                  >
                    <p className="font-bold text-sm">{ep.title}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                      {ep.tech}
                    </p>
                    <p className="mt-1.5">{ep.description}</p>
                    <div className="flex gap-3 mt-2">
                      {ep.githubUrl && (
                        <a href={ep.githubUrl} target="_blank" rel="noreferrer" className="underline">
                          GitHub
                        </a>
                      )}
                      {ep.liveUrl && (
                        <a href={ep.liveUrl} target="_blank" rel="noreferrer" className="underline">
                          Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* EDIT PROFILE MODE */
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Personal Info */}
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold">Personal Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Username"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone (private by default)"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Location (optional)"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.spokenLanguages}
                  onChange={(e) => setForm({ ...form, spokenLanguages: e.target.value })}
                  placeholder="Languages (comma-separated)"
                  className="px-3 py-2 rounded-xl border"
                />
              </div>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Bio..."
                className="w-full px-3 py-2 rounded-xl border"
              />
            </div>

            {/* Academic Info */}
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold">Academic Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  placeholder="College / University"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  placeholder="Degree & Course"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Department"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  placeholder="Semester / Year"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                  placeholder="Graduation Year"
                  className="px-3 py-2 rounded-xl border"
                />
                <input
                  value={form.subjectsOfInterest}
                  onChange={(e) => setForm({ ...form, subjectsOfInterest: e.target.value })}
                  placeholder="Subjects of Interest"
                  className="px-3 py-2 rounded-xl border"
                />
              </div>
              <input
                value={form.academicAchievements}
                onChange={(e) => setForm({ ...form, academicAchievements: e.target.value })}
                placeholder="Academic Achievements (comma-separated)"
                className="w-full px-3 py-2 rounded-xl border"
              />
            </div>

            {/* Skills & Interests */}
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold">Skills &amp; Interests</h4>
              <input
                value={form.programmingLanguages}
                onChange={(e) => setForm({ ...form, programmingLanguages: e.target.value })}
                placeholder="Programming Languages (e.g. Python, C++, JS)"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Technical Skills Offered (synced with SkillBridge)"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.skillsWanted}
                onChange={(e) => setForm({ ...form, skillsWanted: e.target.value })}
                placeholder="Skills Wanted (synced with SkillBridge)"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.tools}
                onChange={(e) => setForm({ ...form, tools: e.target.value })}
                placeholder="Tools & Technologies"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.softSkills}
                onChange={(e) => setForm({ ...form, softSkills: e.target.value })}
                placeholder="Soft Skills"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.interests}
                onChange={(e) => setForm({ ...form, interests: e.target.value })}
                placeholder="Areas of Interest"
                className="w-full px-3 py-2 rounded-xl border"
              />
            </div>

            {/* Social Links & Privacy */}
            <div
              className="rounded-2xl p-5 border space-y-3 text-xs"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <h4 className="text-sm font-bold">Social Links &amp; Privacy</h4>
              <input
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="GitHub URL"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="LinkedIn URL"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="Personal Website / Portfolio URL"
                className="w-full px-3 py-2 rounded-xl border"
              />
              <input
                value={form.otherSocialUrl}
                onChange={(e) => setForm({ ...form, otherSocialUrl: e.target.value })}
                placeholder="Other Social Profile URL"
                className="w-full px-3 py-2 rounded-xl border"
              />

              <div className="pt-2 space-y-2 border-t" style={{ borderColor: 'var(--ds-border)' }}>
                <label className="font-semibold block">Public Profile Visibility</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'everyone', label: 'Everyone', icon: Globe },
                    { id: 'logged_in_students', label: 'DevSphere Students', icon: Users },
                    { id: 'private', label: 'Private', icon: Lock },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setForm({ ...form, visibility: id })}
                      className={`p-2 rounded-xl border flex items-center justify-center gap-1.5 cursor-pointer ${
                        form.visibility === id ? 'text-white' : ''
                      }`}
                      style={
                        form.visibility === id
                          ? { backgroundColor: 'var(--ds-primary)', borderColor: 'var(--ds-primary)' }
                          : { borderColor: 'var(--ds-border)' }
                      }
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={form.showContactInfo}
                    onChange={(e) => setForm({ ...form, showContactInfo: e.target.checked })}
                  />
                  <span>Allow public profile viewers to see my email &amp; phone</span>
                </label>
              </div>
            </div>
          </div>

          {/* External Projects Editor */}
          <div
            className="rounded-2xl p-5 border space-y-3 text-xs"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <h4 className="text-sm font-bold">External Portfolio Projects</h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                value={newExtProj.title}
                onChange={(e) => setNewExtProj({ ...newExtProj, title: e.target.value })}
                placeholder="Project Title"
                className="px-3 py-2 rounded-xl border"
              />
              <input
                value={newExtProj.tech}
                onChange={(e) => setNewExtProj({ ...newExtProj, tech: e.target.value })}
                placeholder="Technologies"
                className="px-3 py-2 rounded-xl border"
              />
              <input
                value={newExtProj.githubUrl}
                onChange={(e) => setNewExtProj({ ...newExtProj, githubUrl: e.target.value })}
                placeholder="GitHub Link"
                className="px-3 py-2 rounded-xl border"
              />
              <input
                value={newExtProj.liveUrl}
                onChange={(e) => setNewExtProj({ ...newExtProj, liveUrl: e.target.value })}
                placeholder="Live Demo Link"
                className="px-3 py-2 rounded-xl border"
              />
              <button
                type="button"
                onClick={handleAddExternalProject}
                className="px-3 py-2 rounded-xl text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <input
              value={newExtProj.description}
              onChange={(e) => setNewExtProj({ ...newExtProj, description: e.target.value })}
              placeholder="Project description..."
              className="w-full px-3 py-2 rounded-xl border"
            />
            {form.externalProjects.map((ep) => (
              <div
                key={ep.id}
                className="p-2.5 rounded-xl border flex items-center justify-between"
                style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
              >
                <span>
                  <strong>{ep.title}</strong> ({ep.tech})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      externalProjects: prev.externalProjects.filter((x) => x.id !== ep.id),
                    }))
                  }
                  className="text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>
      )}
    </div>
  );
}
