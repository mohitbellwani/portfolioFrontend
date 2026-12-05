export const VISUAL_THEMES = [
  {
    id: 'sparkle',
    name: 'Sparkle Fairytale',
    emoji: '✨',
    sky: ['#c4b5fd', '#fbcfe8', '#bae6fd'],
    cardBack: ['#f9a8d4', '#e879f9', '#c084fc', '#f472b6'],
    rimColor: '#f9a8d4',
    goldAccent: '#fde047',
    lights: ['#fff1f2', '#f472b6', '#c084fc'],
    bokeh: ['#fbcfe8', '#e9d5ff', '#bae6fd', '#fef08a'],
    pageBg: 'linear-gradient(160deg, #e9d5ff 0%, #fbcfe8 50%, #bae6fd 100%)',
    accentGradient: 'from-pink-500 via-purple-500 to-indigo-500',
    buttonGradient: 'from-pink-400 to-purple-500',
    swatch: 'linear-gradient(135deg, #f9a8d4, #c084fc)',
  },
  {
    id: 'mermaid',
    name: 'Mermaid Lagoon',
    emoji: '🧜‍♀️',
    sky: ['#67e8f9', '#a5f3fc', '#c4b5fd'],
    cardBack: ['#2dd4bf', '#38bdf8', '#818cf8', '#22d3ee'],
    rimColor: '#5eead4',
    goldAccent: '#fef08a',
    lights: ['#ecfeff', '#2dd4bf', '#38bdf8'],
    bokeh: ['#a5f3fc', '#99f6e4', '#c4b5fd', '#fef08a'],
    pageBg: 'linear-gradient(160deg, #a5f3fc 0%, #99f6e4 50%, #ddd6fe 100%)',
    accentGradient: 'from-teal-500 via-cyan-500 to-indigo-500',
    buttonGradient: 'from-teal-400 to-cyan-500',
    swatch: 'linear-gradient(135deg, #2dd4bf, #38bdf8)',
  },
  {
    id: 'candy',
    name: 'Candy Unicorn',
    emoji: '🍭',
    sky: ['#fda4af', '#fde68a', '#f9a8d4'],
    cardBack: ['#fb7185', '#f472b6', '#fbbf24', '#f43f5e'],
    rimColor: '#fda4af',
    goldAccent: '#fffbeb',
    lights: ['#fff1f2', '#fb7185', '#fbbf24'],
    bokeh: ['#fecdd3', '#fde68a', '#fbcfe8', '#ffffff'],
    pageBg: 'linear-gradient(160deg, #fecdd3 0%, #fde68a 50%, #fbcfe8 100%)',
    accentGradient: 'from-rose-500 via-pink-500 to-amber-500',
    buttonGradient: 'from-rose-400 to-amber-400',
    swatch: 'linear-gradient(135deg, #fb7185, #fbbf24)',
  },
  {
    id: 'garden',
    name: 'Enchanted Garden',
    emoji: '🌸',
    sky: ['#a7f3d0', '#fbcfe8', '#fef08a'],
    cardBack: ['#34d399', '#f472b6', '#a78bfa', '#10b981'],
    rimColor: '#6ee7b7',
    goldAccent: '#fde68a',
    lights: ['#ecfdf5', '#f472b6', '#34d399'],
    bokeh: ['#a7f3d0', '#fbcfe8', '#fef08a', '#ddd6fe'],
    pageBg: 'linear-gradient(160deg, #a7f3d0 0%, #fbcfe8 55%, #fef9c3 100%)',
    accentGradient: 'from-emerald-500 via-pink-500 to-purple-500',
    buttonGradient: 'from-emerald-400 to-pink-400',
    swatch: 'linear-gradient(135deg, #34d399, #f472b6)',
  },
  {
    id: 'starlight',
    name: 'Starlight Princess',
    emoji: '👑',
    sky: ['#818cf8', '#e879f9', '#fde68a'],
    cardBack: ['#a855f7', '#ec4899', '#f59e0b', '#8b5cf6'],
    rimColor: '#c084fc',
    goldAccent: '#fde047',
    lights: ['#faf5ff', '#e879f9', '#fbbf24'],
    bokeh: ['#e9d5ff', '#f5d0fe', '#fde68a', '#c7d2fe'],
    pageBg: 'linear-gradient(160deg, #c7d2fe 0%, #f5d0fe 50%, #fef08a 100%)',
    accentGradient: 'from-purple-600 via-fuchsia-500 to-amber-500',
    buttonGradient: 'from-purple-500 to-amber-400',
    swatch: 'linear-gradient(135deg, #a855f7, #f59e0b)',
  },
];

export function getVisualTheme(themeId) {
  return VISUAL_THEMES.find((t) => t.id === themeId) || VISUAL_THEMES[0];
}

export function formatTimeClock(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatScoreTime(ms) {
  const secs = Math.max(0, ms / 1000);
  if (secs < 60) {
    return `${secs.toFixed(1)}s`;
  }
  const mins = Math.floor(secs / 60);
  const rem = (secs % 60).toFixed(1).padStart(4, '0');
  return `${mins}m ${rem}s`;
}

const HISTORY_STORAGE_KEY = 'match_game_history_v1';

export function loadMatchHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMatchRun(entry) {
  const existing = loadMatchHistory();
  const updated = [entry, ...existing].slice(0, 30);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearMatchHistory() {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}
