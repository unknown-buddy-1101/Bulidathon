import { Bell, CheckCheck, Trash2, MailOpen } from 'lucide-react';
import { useCodeArena } from '../../context/CodeArenaContext';

export default function CodeArenaNotifications() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    profile,
    updateProfile,
  } = useCodeArena();

  const prefs = profile.notificationPrefs || {
    inApp: true,
    email: false,
    submissions: true,
    daily: true,
    community: true,
    achievements: true,
  };

  const togglePref = async (key) => {
    await updateProfile({
      notificationPrefs: { ...prefs, [key]: !prefs[key] },
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Bell className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            Notifications &amp; Preferences
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Manage in-app alerts and optional email notification settings.
          </p>
        </div>

        <button
          onClick={markAllNotificationsRead}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer self-start"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <CheckCheck className="w-4 h-4" />
          Mark All Read
        </button>
      </div>

      {/* Notification Preferences */}
      <div
        className="rounded-2xl p-5 border space-y-3 text-xs"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        <h2 className="text-sm font-bold">Notification Preferences</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { key: 'inApp', label: 'In-App Notifications' },
            { key: 'email', label: 'Email Notifications' },
            { key: 'submissions', label: 'Submission Verdicts' },
            { key: 'daily', label: 'Daily Challenges' },
            { key: 'community', label: 'Community Replies' },
            { key: 'achievements', label: 'XP & Achievements' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                onChange={() => togglePref(item.key)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Notification List */}
      <div
        className="rounded-2xl p-5 border space-y-2.5"
        style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
      >
        {notifications.length === 0 ? (
          <p className="text-xs py-8 text-center" style={{ color: 'var(--ds-text-muted)' }}>
            You have no notifications.
          </p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs"
              style={{
                backgroundColor: n.read ? 'var(--ds-surface-alt)' : 'var(--ds-surface)',
                borderColor: n.read ? 'var(--ds-border)' : 'var(--ds-primary)',
              }}
            >
              <div>
                <p className="font-bold">{n.title}</p>
                <p className="mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                  {n.message}
                </p>
                <p className="text-[10px] mt-1 opacity-60">
                  {(n.createdAt || '').split('T')[0]}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => markNotificationRead(n.id, !n.read)}
                  className="p-1.5 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                  title={n.read ? 'Mark unread' : 'Mark read'}
                >
                  <MailOpen className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteNotification(n.id)}
                  className="p-1.5 rounded-lg border text-rose-400 cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
