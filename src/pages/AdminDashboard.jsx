import { Shield, Users, Code2, AlertTriangle, Settings as SettingsIcon } from 'lucide-react';
import { PROBLEMS_LIBRARY } from '../data/problemsLibrary';
import { useApp } from '../context/AppContext';

export default function AdminDashboard() {
  const { state } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6" style={{ color: 'var(--ds-primary)' }} />
            Admin Dashboard
          </h2>
          <p className="text-sm" style={{ color: 'var(--ds-text-muted)' }}>
            Platform overview, student accounts, content library, and moderation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Demo Students', value: state.students.length + 1, icon: Users },
          { label: 'CodeArena Problems', value: PROBLEMS_LIBRARY.length, icon: Code2 },
          { label: 'Reported Content', value: 0, icon: AlertTriangle },
          { label: 'Active Theme', value: state.settings.theme || 'midnight-violet', icon: SettingsIcon },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl p-5 border shadow-sm"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                {label}
              </span>
              <Icon className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
            </div>
            <p className="text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div
        className="rounded-2xl p-5 border shadow-sm"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <h3 className="font-semibold text-sm mb-3">Student Accounts</h3>
        <div className="space-y-2">
          {state.students.map((s) => (
            <div
              key={s.id}
              className="p-3 rounded-xl border flex items-center justify-between text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              <div>
                <p className="font-semibold">{s.name}</p>
                <p style={{ color: 'var(--ds-text-muted)' }}>
                  {s.course} • {s.semester}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-medium">
                Active
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
