export const THEMES = {
  dark: {
    id: 'dark',
    name: 'Dark',
    circleColor: '#111827',
    description: 'Dark navy interface with violet accents and high-contrast text.',
    swatches: ['#111827', '#1F2937', '#6D5CE8', '#3B82F6'],
    vars: {
      '--ds-primary': '#6D5CE8',
      '--ds-primary-hover': '#5B4BC4',
      '--ds-secondary': '#3B82F6',
      '--ds-sidebar-bg': '#0F172A',
      '--ds-sidebar-border': '#1E293B',
      '--ds-sidebar-text': '#F8FAFC',
      '--ds-sidebar-muted': '#CBD5E1',
      '--ds-bg': '#111827',
      '--ds-surface': '#1F2937',
      '--ds-surface-alt': '#162032',
      '--ds-border': '#334155',
      '--ds-text': '#F8FAFC',
      '--ds-text-muted': '#CBD5E1',
      '--ds-chart-bar': '#6D5CE8',
      '--ds-chart-axis': '#CBD5E1',
    },
  },
  light: {
    id: 'light',
    name: 'Light',
    circleColor: '#FFFFFF',
    description: 'Bright white and soft grey interface with clean blue accents.',
    swatches: ['#F3F4F6', '#FFFFFF', '#2563EB', '#E2E8F0'],
    vars: {
      '--ds-primary': '#2563EB',
      '--ds-primary-hover': '#1D4ED8',
      '--ds-secondary': '#3B82F6',
      '--ds-sidebar-bg': '#FFFFFF',
      '--ds-sidebar-border': '#E2E8F0',
      '--ds-sidebar-text': '#0F172A',
      '--ds-sidebar-muted': '#475569',
      '--ds-bg': '#F3F4F6',
      '--ds-surface': '#FFFFFF',
      '--ds-surface-alt': '#F8FAFC',
      '--ds-border': '#E2E8F0',
      '--ds-text': '#0F172A',
      '--ds-text-muted': '#475569',
      '--ds-chart-bar': '#2563EB',
      '--ds-chart-axis': '#475569',
    },
  },
  blue: {
    id: 'blue',
    name: 'Blue',
    circleColor: '#0EA5E9',
    description: 'Deep ocean blue interface with cyan accents.',
    swatches: ['#0C192C', '#132640', '#0EA5E9', '#06B6D4'],
    vars: {
      '--ds-primary': '#0EA5E9',
      '--ds-primary-hover': '#0284C7',
      '--ds-secondary': '#06B6D4',
      '--ds-sidebar-bg': '#071324',
      '--ds-sidebar-border': '#162A45',
      '--ds-sidebar-text': '#F0F9FF',
      '--ds-sidebar-muted': '#BAE6FD',
      '--ds-bg': '#0C192C',
      '--ds-surface': '#132640',
      '--ds-surface-alt': '#0F1F36',
      '--ds-border': '#1E3A5F',
      '--ds-text': '#F0F9FF',
      '--ds-text-muted': '#BAE6FD',
      '--ds-chart-bar': '#0EA5E9',
      '--ds-chart-axis': '#BAE6FD',
    },
  },
};

export function normalizeThemeId(themeId) {
  if (THEMES[themeId]) return themeId;
  if (themeId === 'light-minimal') return 'light';
  if (themeId === 'ocean-blue') return 'blue';
  return 'dark';
}

export function applyTheme(themeId) {
  const id = normalizeThemeId(themeId);
  const theme = THEMES[id];
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([key, val]) => {
    root.style.setProperty(key, val);
  });
  root.setAttribute('data-theme', theme.id);
}
