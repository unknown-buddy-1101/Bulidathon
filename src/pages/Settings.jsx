import { useState } from 'react';
import { Trash2, LogOut, Bell, Palette, UserCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { THEMES, normalizeThemeId } from '../data/themes';

export default function Settings() {
  const { state, updateSettings, resetDemoData, toggleDemoSession } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleNotif = (key) => {
    updateSettings({
      notifications: {
        ...state.settings.notifications,
        [key]: !state.settings.notifications[key],
      },
    });
  };

  const toggleAppearance = (key) => {
    updateSettings({
      appearance: {
        ...state.settings.appearance,
        [key]: !state.settings.appearance[key],
      },
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500">
          Manage your preferences, demo session, and localStorage data.
        </p>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
        <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#6D5CE8]" />
          Account Information (Demo)
        </h3>
        <p className="text-xs text-slate-600">
          Signed in as <span className="font-semibold">{state.profile.name}</span> ({state.profile.email})
        </p>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#3B82F6]" />
          Notification Preferences
        </h3>
        {[
          { key: 'studyReminders', label: 'StudySphere deadline reminders' },
          { key: 'skillBridgeRequests', label: 'SkillBridge connection requests' },
          { key: 'achievementAlerts', label: 'Achievement unlock alerts' },
        ].map(({ key, label }) => (
          <label key={key} className="flex items-center justify-between text-sm text-slate-700 cursor-pointer">
            <span>{label}</span>
            <input
              type="checkbox"
              checked={state.settings.notifications[key]}
              onChange={() => toggleNotif(key)}
              className="w-4 h-4 accent-[#6D5CE8]"
            />
          </label>
        ))}
      </div>

      {/* Theme Customisation */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
            <Palette className="w-4 h-4" style={{ color: 'var(--ds-primary)' }} />
            Theme Customisation
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a global theme. Changes apply immediately across all pages and persist in localStorage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.values(THEMES).map((t) => {
            const isActive = normalizeThemeId(state.settings.theme) === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => updateSettings({ theme: t.id })}
                className={`text-left p-4 rounded-xl border-2 transition cursor-pointer ${
                  isActive
                    ? 'border-[var(--ds-primary)] bg-slate-50 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm text-slate-900">{t.name}</span>
                  {isActive && (
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full text-white flex items-center gap-1"
                      style={{ backgroundColor: 'var(--ds-primary)' }}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mb-3">{t.description}</p>
                <div className="flex items-center gap-1.5">
                  {t.swatches.map((hex, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full border border-slate-300"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Appearance Preferences */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#34D399]" />
          Appearance Preferences
        </h3>
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer">
          <span>Compact sidebar width</span>
          <input
            type="checkbox"
            checked={state.settings.appearance.compactSidebar}
            onChange={() => toggleAppearance('compactSidebar')}
            className="w-4 h-4 accent-[#6D5CE8]"
          />
        </label>
      </div>

      {/* Data & Session */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-900 text-sm">Demo Data & Session</h3>
        <div className="flex flex-wrap gap-3">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Demo Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-medium cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            onClick={() => toggleDemoSession(false)}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Exit Demo Session</span>
          </button>
        </div>
      </div>
    </div>
  );
}
