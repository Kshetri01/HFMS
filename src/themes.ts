export type ThemeId =
  | 'navy-lime'
  | 'paper-cornflower'
  | 'forest-purple'
  | 'terracotta-cream'
  | 'teal-amber';

export interface ThreeColorTheme {
  id: ThemeId;
  name: string;
  colorsLabel: string;
  // Swatches for the 3-color preview pill
  swatches: [string, string, string];
  // Core 3-color palette tokens
  pageBg: string;
  cardBg: string;
  softBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  // Top Navbar
  navBg: string;
  navText: string;
  navMuted: string;
  navBorder: string;
  // Hero & Location Strip
  heroBg: string;
  heroText: string;
  heroMuted: string;
  stripBg: string;
  stripText: string;
  stripBorder: string;
  // Primary Accent (Buttons, Active Pills, Badges)
  accentBg: string;
  accentHoverBg: string;
  accentText: string;
  accentSoftBg: string;
  accentSoftText: string;
}

export const THREE_COLOR_THEMES: Record<ThemeId, ThreeColorTheme> = {
  'navy-lime': {
    id: 'navy-lime',
    name: '1. Midnight Navy, Cloud White & Electric Lime',
    colorsLabel: 'Midnight Navy • Cloud White • Electric Lime',
    swatches: ['#0B1D3A', '#F4F7FA', '#A3E635'],
    pageBg: '#F4F7FA',
    cardBg: '#FFFFFF',
    softBg: '#EBF0F6',
    border: '#D5DFEB',
    textPrimary: '#0B1D3A',
    textSecondary: '#475569',
    navBg: '#0B1D3A',
    navText: '#FFFFFF',
    navMuted: '#CBD5E1',
    navBorder: '#1E3A5F',
    heroBg: '#FFFFFF',
    heroText: '#0B1D3A',
    heroMuted: '#475569',
    stripBg: '#0B1D3A',
    stripText: '#F4F7FA',
    stripBorder: '#1E3A5F',
    accentBg: '#A3E635',
    accentHoverBg: '#84CC16',
    accentText: '#0B1D3A',
    accentSoftBg: '#ECFCCB',
    accentSoftText: '#365314',
  },
  'paper-cornflower': {
    id: 'paper-cornflower',
    name: 'Paper White, Ink Black & Cornflower Blue',
    colorsLabel: 'Paper White • Ink Black • Cornflower Blue',
    swatches: ['#FAF9F6', '#111827', '#5383EC'],
    pageBg: '#FAF9F6',
    cardBg: '#FFFFFF',
    softBg: '#F2F0EB',
    border: '#E2DFD7',
    textPrimary: '#111827',
    textSecondary: '#4B5563',
    navBg: '#FFFFFF',
    navText: '#111827',
    navMuted: '#6B7280',
    navBorder: '#E2DFD7',
    heroBg: '#FFFFFF',
    heroText: '#111827',
    heroMuted: '#4B5563',
    stripBg: '#FFFFFF',
    stripText: '#111827',
    stripBorder: '#E2DFD7',
    accentBg: '#5383EC',
    accentHoverBg: '#3B6DE0',
    accentText: '#FFFFFF',
    accentSoftBg: '#EEF4FE',
    accentSoftText: '#1E40AF',
  },
  'forest-purple': {
    id: 'forest-purple',
    name: '3. Forest Green, Sand Beige & Electric Purple',
    colorsLabel: 'Forest Green • Sand Beige • Electric Purple',
    swatches: ['#163A2B', '#F2ECE1', '#7C3AED'],
    pageBg: '#F2ECE1',
    cardBg: '#FCF9F3',
    softBg: '#E8DFCF',
    border: '#D6CBB8',
    textPrimary: '#163A2B',
    textSecondary: '#4B5E54',
    navBg: '#163A2B',
    navText: '#FCF9F3',
    navMuted: '#B8D4C6',
    navBorder: '#24543F',
    heroBg: '#FCF9F3',
    heroText: '#163A2B',
    heroMuted: '#4B5E54',
    stripBg: '#163A2B',
    stripText: '#F2ECE1',
    stripBorder: '#24543F',
    accentBg: '#7C3AED',
    accentHoverBg: '#6D28D9',
    accentText: '#FFFFFF',
    accentSoftBg: '#EDE9FE',
    accentSoftText: '#5B21B6',
  },
  'terracotta-cream': {
    id: 'terracotta-cream',
    name: '4. Charcoal Espresso, Warm Cream & Terracotta',
    colorsLabel: 'Charcoal • Warm Cream • Terracotta',
    swatches: ['#231F20', '#FAF5EE', '#C2410C'],
    pageBg: '#FAF5EE',
    cardBg: '#FFFFFF',
    softBg: '#F2E9DD',
    border: '#E4D8C8',
    textPrimary: '#231F20',
    textSecondary: '#5C534E',
    navBg: '#231F20',
    navText: '#FAF5EE',
    navMuted: '#D6CEC7',
    navBorder: '#3A3435',
    heroBg: '#FFFFFF',
    heroText: '#231F20',
    heroMuted: '#5C534E',
    stripBg: '#F2E9DD',
    stripText: '#231F20',
    stripBorder: '#E4D8C8',
    accentBg: '#C2410C',
    accentHoverBg: '#9A3412',
    accentText: '#FFFFFF',
    accentSoftBg: '#FFEDD5',
    accentSoftText: '#9A3412',
  },
  'teal-amber': {
    id: 'teal-amber',
    name: '5. Deep Teal, Ice Mint & Warm Amber',
    colorsLabel: 'Deep Teal • Ice Mint • Warm Amber',
    swatches: ['#0F4C5C', '#F1F7F6', '#D97706'],
    pageBg: '#F1F7F6',
    cardBg: '#FFFFFF',
    softBg: '#E2EEEC',
    border: '#C9DEDB',
    textPrimary: '#0F3843',
    textSecondary: '#45646B',
    navBg: '#0F4C5C',
    navText: '#FFFFFF',
    navMuted: '#B7DCE2',
    navBorder: '#186478',
    heroBg: '#FFFFFF',
    heroText: '#0F3843',
    heroMuted: '#45646B',
    stripBg: '#0F4C5C',
    stripText: '#F1F7F6',
    stripBorder: '#186478',
    accentBg: '#D97706',
    accentHoverBg: '#B45309',
    accentText: '#FFFFFF',
    accentSoftBg: '#FEF3C7',
    accentSoftText: '#92400E',
  },
};

export const PAPER_CORNFLOWER_DARK: ThreeColorTheme = {
  id: 'paper-cornflower',
  name: 'Ink Dark & Cornflower Blue',
  colorsLabel: 'Ink Dark • Paper White • Cornflower Blue',
  swatches: ['#0F141E', '#F3F4F6', '#5383EC'],
  pageBg: '#0F141E',
  cardBg: '#161D2B',
  softBg: '#1E2738',
  border: '#293548',
  textPrimary: '#F3F4F6',
  textSecondary: '#9CA3AF',
  navBg: '#161D2B',
  navText: '#F3F4F6',
  navMuted: '#9CA3AF',
  navBorder: '#293548',
  heroBg: '#161D2B',
  heroText: '#F3F4F6',
  heroMuted: '#9CA3AF',
  stripBg: '#161D2B',
  stripText: '#F3F4F6',
  stripBorder: '#293548',
  accentBg: '#5383EC',
  accentHoverBg: '#6B95F2',
  accentText: '#FFFFFF',
  accentSoftBg: '#1E2D4A',
  accentSoftText: '#93C5FD',
};

