import { TextStyle, Platform } from 'react-native';

export const typography = {
  fonts: {
    quran: Platform.select({
      ios: 'Amiri',
      android: 'Amiri',
      default: 'serif',
    }),
    heading: Platform.select({
      ios: 'ReadexPro',
      android: 'ReadexPro',
      default: 'System',
    }),
    body: Platform.select({
      ios: 'ReadexPro',
      android: 'ReadexPro',
      default: 'System',
    }),
  },
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 26,
    quranSm: 20,
    quranMd: 25,
    quranLg: 30,
    quranXl: 36,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.8,
    quran: 2.2, // Essential for Arabic Tashkeel (harakat)
  },
};

export const createTextStyle = (
  size: keyof typeof typography.sizes,
  isQuran = false,
  isBold = false
): TextStyle => ({
  fontSize: typography.sizes[size],
  fontFamily: isQuran ? typography.fonts.quran : typography.fonts.heading,
  lineHeight: isQuran
    ? typography.sizes[size] * typography.lineHeights.quran
    : typography.sizes[size] * typography.lineHeights.normal,
  fontWeight: isBold ? '700' : '400',
  textAlign: 'right',
  writingDirection: 'rtl',
});
