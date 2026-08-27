import React, { createContext, useContext, useMemo } from 'react';
import '../theme/tokens.css';

/**
 * ThemeProvider enforces the Premium Hybrid design system.
 * Tokens live in CSS variables; this context exposes the same values to JS.
 */
export const themeTokens = {
  colors: {
    parchment: '#F9F6F0',
    parchmentDeep: '#F0EBE1',
    surface: '#FFFFFF',
    surfaceMuted: '#F3EFE6',
    navy: '#1A2B3C',
    inkSecondary: '#3D4F5F',
    inkMuted: '#5A6B7A',
    forest: '#3D5C48',
    forestHover: '#2F4838',
    gold: '#C8A45C',
    goldHover: '#B8923F',
    goldDeep: '#8B6F2E',
    success: '#2F6B4A',
    error: '#9B3B3B',
  },
  fonts: {
    display: '"Outfit", system-ui, -apple-system, sans-serif',
    body: '"Outfit", system-ui, -apple-system, sans-serif',
  },
  card: {
    radius: '12px',
    padding: '20px',
    shadow: '0 4px 20px rgba(26, 43, 60, 0.06)',
    deedAccent: '2px solid #C8A45C',
  },
  button: {
    radius: '8px',
    padding: '12px 24px',
  },
};

const ThemeContext = createContext(themeTokens);

export const ThemeProvider = ({ children }) => {
  const value = useMemo(() => themeTokens, []);
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export default ThemeContext;
