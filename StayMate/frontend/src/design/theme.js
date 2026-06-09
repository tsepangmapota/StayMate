export const colors = {
  background: '#0A0E14',
  secondaryBackground: '#161B22',
  card: '#1C2128',
  elevated: '#22272E',
  primaryAccent: '#20C997',
  secondaryAccent: '#3D3D4E',
  highlight: 'rgba(32,201,151,0.12)',
  text: '#FFFFFF',
  secondaryText: '#8B949E',
  mutedText: '#6E7681',
  success: '#1DB954',
  warning: '#F59E0B',
  error: '#EF4444',
  primaryGradientStart: '#20C997',
  primaryGradientEnd: '#1DB954',
  secondaryGradientStart: '#3D3D4E',
  secondaryGradientEnd: '#484F58',
  coralSoft: 'rgba(32,201,151,0.16)',
  indigoSoft: 'rgba(32,201,151,0.10)',
  violetSoft: 'rgba(61,61,78,0.45)',
  line: 'rgba(139,148,158,0.18)',
  lineStrong: 'rgba(32,201,151,0.28)',
  ink: '#0A0E14',
  obsidian: '#161B22',
  charcoal: '#1C2128',
  graphite: '#161B22',
  steel: '#22272E',
  muted: '#8B949E',
  soft: '#8B949E',
  blue: '#20C997',
  blueSoft: 'rgba(32,201,151,0.16)',
  cyan: '#20C997',
  glow: '#20C997',
  silver: '#FFFFFF',
  danger: '#EF4444',
  gold: '#FBBF24'
};

export const type = {
  hero: {
    fontSize: 36,
    lineHeight: 41,
    fontWeight: '900',
    letterSpacing: -0.5
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.3
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
    letterSpacing: 0
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase'
  }
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  screen: 18,
  section: 24
};

export const shadows = {
  glow: {
    shadowColor: colors.glow,
    shadowOpacity: 0.22,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8
  },
  deep: {
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10
  },
  soft: {
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  }
};

export const glass = {
  surface: 'rgba(28,33,40,0.92)',
  panel: 'rgba(22,27,34,0.94)',
  subtle: 'rgba(32,201,151,0.08)',
  elevated: 'rgba(34,39,46,0.95)'
};

export const roomImages = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80'
];

export function fallbackRoomImage(id = '') {
  const index = Math.abs(String(id).split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)) % roomImages.length;
  return roomImages[index];
}
