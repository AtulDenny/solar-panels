import { DefaultTheme } from 'react-native-paper';

export const colors = {
  primary: '#2E7D32',
  primaryLight: '#60AD5E',
  primaryDark: '#005005',
  secondary: '#FFA000',
  secondaryLight: '#FFD149',
  secondaryDark: '#C67100',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  error: '#B00020',
  text: '#212121',
  textSecondary: '#757575',
  disabled: '#BDBDBD',
  placeholder: '#9E9E9E',
  backdrop: 'rgba(0, 0, 0, 0.5)',
  notification: '#FF6D00',
  success: '#4CAF50',
  warning: '#FFC107',
  info: '#2196F3',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 16,
  xl: 24,
  round: 100,
};

const theme = {
  ...DefaultTheme,
  roundness: 4,
  colors: {
    ...DefaultTheme.colors,
    ...colors,
  },
  spacing,
  borderRadius,
  fonts: {
    ...DefaultTheme.fonts,
    regular: {
      fontFamily: 'System',
      fontWeight: '400',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    light: {
      fontFamily: 'System',
      fontWeight: '300',
    },
    thin: {
      fontFamily: 'System',
      fontWeight: '100',
    },
  },
  animation: {
    scale: 1.0,
  },
};

export default theme;
