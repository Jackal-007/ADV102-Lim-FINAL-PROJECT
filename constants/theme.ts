import { TextStyle } from 'react-native';

export const COLORS = {
  // Premium Dark Theme
  primary: '#1A1A1A',      // Almost black
  primaryDark: '#0D0D0D',   // Deepest black
  primaryLight: '#2A2A2A',  // Dark gray
  accent: '#C8A84E',        // Premium gold
  accentLight: '#DDBD6E',   // Light gold
  accentDark: '#A8893A',    // Dark gold
  
  // Secondary
  success: '#2E7D32',
  error: '#C62828',
  warning: '#F57C00',
  info: '#1976D2',
  
  // Neutrals
  white: '#FFFFFF',
  offWhite: '#F5F5F5',
  grayLight: '#E0E0E0',
  grayMedium: '#9E9E9E',
  grayDark: '#424242',
  black: '#000000',
  
  // Backgrounds
  background: '#F8F8F8',
  card: '#FFFFFF',
  cardDark: '#1E1E1E',
  overlay: 'rgba(0,0,0,0.7)',
};

export const TYPOGRAPHY = {
  title: { fontSize: 34, fontWeight: 'bold', letterSpacing: -0.5 } as TextStyle,
  heading: { fontSize: 24, fontWeight: '600', letterSpacing: -0.3 } as TextStyle,
  subheading: { fontSize: 18, fontWeight: '600', letterSpacing: -0.2 } as TextStyle,
  body: { fontSize: 15, fontWeight: '400', letterSpacing: 0 } as TextStyle,
  caption: { fontSize: 12, fontWeight: '400', letterSpacing: 0.2 } as TextStyle,
  label: { fontSize: 11, fontWeight: '500', letterSpacing: 1.5, textTransform: 'uppercase' } as TextStyle,
};

export const SHADOWS = {
  small: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  medium: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  large: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
};

export const SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const BORDERS = { radius: { small: 4, medium: 8, large: 12, xl: 16, circle: 999 } };