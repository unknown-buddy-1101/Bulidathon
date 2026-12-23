import { useState, useRef, useEffect } from 'react';
import { Sun } from 'lucide-react';
import { THEMES, normalizeThemeId } from '../data/themes';
import { useApp } from '../context/AppContext';

export default function BrightnessMenu() {
  const { state, updateSettings } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const activeId = normalizeThemeId(state.settings.theme);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="p-2 rounded-xl border transition cursor-pointer hover:opacity-80"
        style={{ borderColor: 'var(--ds-border)' }}
        title="Brightness / Theme"
        aria-label="Brightness / Theme"
      >
        <Sun className="w-4 h-4" />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 p-2.5 rounded-2xl border shadow-xl flex items-center gap-2.5 z-50"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          {Object.values(THEMES).map((t) => {
            const isSelected = activeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  updateSettings({ theme: t.id });
                  setOpen(false);
                }}
                title={t.name}
                aria-label={`${t.name} theme`}
                className={`w-7 h-7 rounded-full border transition cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-offset-2 ring-[var(--ds-primary)] scale-110'
                    : 'border-slate-300 hover:scale-105'
                }`}
                style={{ backgroundColor: t.circleColor }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
