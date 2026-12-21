export const DARK_COLORS = {
  primary: '#e50914',
  background: '#141414',
  card: '#1f1f1f',
  text: '#ffffff',
  textGray: '#b3b3b3',
  border: '#2A2A2A',
  success: '#22C55E',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.12)',
  mutedButton: '#374151',
};

export const LIGHT_COLORS: ThemeColors = {
  primary: '#e50914',
  background: '#f5f5f5',
  card: '#ffffff',
  text: '#141414',
  textGray: '#525252',
  border: '#e5e5e5',
  success: '#16A34A',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  mutedButton: '#d1d5db',
};

export type ThemeColors = typeof DARK_COLORS;
export type ThemeMode = 'dark' | 'light';

// Eski import'ların kırılmaması için varsayılan dışa aktarım
export const COLORS: ThemeColors = DARK_COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const FONT_SIZE = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
};
