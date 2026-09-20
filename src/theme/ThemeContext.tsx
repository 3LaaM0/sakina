import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { ColorTheme, lightColors, darkColors } from './colors';

interface ThemeContextProps {
  colors: ColorTheme;
  isDark: boolean;
  setScheme: (scheme: 'light' | 'dark' | 'system') => void;
  toggleTheme: () => void;
  activeScheme: 'light' | 'dark' | 'system';
}

const ThemeContext = createContext<ThemeContextProps>({
  colors: lightColors,
  isDark: false,
  setScheme: () => {},
  toggleTheme: () => {},
  activeScheme: 'light',
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [userChoice, setUserChoice] = useState<'light' | 'dark' | 'system'>('light');

  const isDark = userChoice === 'system' ? systemScheme === 'dark' : userChoice === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const toggleTheme = () => {
    setUserChoice((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setScheme = (scheme: 'light' | 'dark' | 'system') => {
    setUserChoice(scheme);
  };

  return (
    <ThemeContext.Provider
      value={{
        colors,
        isDark,
        setScheme,
        toggleTheme,
        activeScheme: userChoice,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
