export const getThemeClasses = (isDark) => ({
  // Backgrounds: Deep Obsidian in Dark, Warm Amber-White Alabaster in Light
  bg: isDark ? 'bg-[#08090e]' : 'bg-[#f5f0e8]',
  bgSurface: isDark ? 'bg-[#0d0f17]' : 'bg-[#ede7db]',
  cardBg: isDark ? 'bg-[#0f121d]/85 backdrop-blur-md' : 'bg-white/85 backdrop-blur-md',
  cardBgHover: isDark ? 'bg-[#151928]/92' : 'bg-[#fffbf2]/95',
  cardBgMuted: isDark ? 'bg-[#0b0e17]/65' : 'bg-[#ede7db]/70',

  // Text
  text: isDark ? 'text-[#f8fafc]' : 'text-[#0f172a]',
  textHeader: isDark ? 'text-white' : 'text-[#0f172a]',
  textMuted: isDark ? 'text-[#94a3b8]' : 'text-[#1e293b] font-medium',
  textSecondary: isDark ? 'text-[#cbd5e1]' : 'text-[#0f172a]',

  // Accent (Cyan/Electric Blue in Dark, Warm Amber/Gold in Light)
  accent: isDark ? 'text-[#00e5ff]' : 'text-[#b45309]',
  accentLight: isDark ? 'text-[#38bdf8]' : 'text-[#b45309]',
  accentBg: isDark ? 'bg-[#0284c7]' : 'bg-[#d97706]',
  accentBgLight: isDark ? 'bg-[#00e5ff]/10' : 'bg-[#d97706]/10',
  accentNeon: isDark ? 'text-[#00e5ff]' : 'text-[#b45309]',
  accentGlow: isDark ? 'shadow-[0_0_24px_rgba(0,229,255,0.2)]' : 'shadow-[0_0_20px_rgba(245,158,11,0.25)]',

  // Status Colors
  statusSuccess: 'text-[#10b981]',
  statusSuccessBg: 'bg-[#10b981]/15',
  statusSuccessBorder: 'border-[#10b981]/30',

  // Borders
  border: isDark ? 'border-white/[0.08]' : 'border-black/[0.08]',
  borderSubtle: isDark ? 'border-white/[0.04]' : 'border-black/[0.04]',
  borderAccent: isDark ? 'border-[#00e5ff]/30' : 'border-[#d97706]/30',
  cardBorder: isDark ? 'border-white/[0.08]' : 'border-black/[0.08]',
  cardHoverBorder: isDark ? 'hover:border-[#00e5ff]/40' : 'hover:border-[#f59e0b]/40',

  // Navigation
  navBg: isDark ? 'bg-[#08090e]/85' : 'bg-[#f5f0e8]/85',
  sidebarBg: isDark ? 'bg-[#0d0f17]/80' : 'bg-white/80',
  sidebarBorder: isDark ? 'border-white/[0.08]' : 'border-black/[0.08]',

  // Tags & Pills
  tagBg: isDark ? 'bg-white/[0.04] border-white/[0.08]' : 'bg-black/[0.03] border-black/[0.08]',
  tagText: isDark ? 'text-[#94a3b8]' : 'text-[#4a4a6a]',
  tagHover: isDark ? 'hover:border-[#00e5ff]/50 hover:text-[#38bdf8] hover:bg-[#00e5ff]/10' : 'hover:border-[#f59e0b] hover:text-[#d97706] hover:bg-[#d97706]/10',

  // Buttons
  primaryText: isDark ? 'text-[#38bdf8]' : 'text-[#d97706]',
  primaryBgLight: isDark ? 'bg-[#00e5ff]/10' : 'bg-[#d97706]/10',
  buttonBg: isDark ? 'bg-[#121522] hover:bg-[#181d2f]' : 'bg-[#ede7db] hover:bg-[#e5ddd0]',

  // Grid overlay
  gridColor: isDark ? 'rgba(0,229,255,0.02)' : 'rgba(217,119,6,0.03)',

  // Gradient for name accent
  nameGradient: isDark
    ? 'bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#818cf8]'
    : 'bg-gradient-to-r from-[#f59e0b] via-[#d97706] to-[#ea580c]',

  // Section divider
  dividerGradient: isDark
    ? 'bg-gradient-to-r from-[#00e5ff] via-[#38bdf8] to-[#6366f1]'
    : 'bg-gradient-to-r from-[#f59e0b] to-[#d97706]',

  // Button gradients
  btnPrimaryGradient: isDark
    ? 'bg-gradient-to-r from-[#0284c7] via-[#0369a1] to-[#4338ca]'
    : 'bg-gradient-to-r from-[#d97706] to-[#ea580c]',
});

// Particle color configs for ConstellationCanvas
// Dark: Electric Cyan/Blue stars
// Light: Warm Amber and Radiant Gold stars
export const getParticleColors = (isDark) => isDark
  ? { r: 0, g: 229, b: 255, nr: 0, ng: 229, nb: 255 }       // cyan in dark
  : { r: 217, g: 119, b: 6, nr: 245, ng: 158, nb: 11 };     // warm amber & gold in light
