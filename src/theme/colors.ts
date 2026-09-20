/**
 * سكينة (Sakina) - Visual Identity & Color System
 * STRICT PALETTE: Earthy Oasis Green & Soft Desert Sand.
 * ZERO RED, zero saturated neon, zero harsh contrasts.
 */

export interface ColorTheme {
  background: string;
  surface: string;
  surfaceVariant: string;
  surfaceElevated: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  accent: string;
  accentLight: string;
  accentMuted: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderLight: string;
  activeIndicator: string;
  badgeBackground: string;
  badgeText: string;
  qiblaAlignedGlow: string;
  cardShadow: string;
}

export const lightColors: ColorTheme = {
  background: '#F7F4EE',       // Soft Sand (رمل ناعم)
  surface: '#EFE7DA',          // Sand Dunes (رملي كريمي)
  surfaceVariant: '#E5DCCF',   // Deeper warm sand
  surfaceElevated: '#FDFBF7',  // Elevated white sand
  primary: '#234E38',          // Oasis Olive (أخضر الواحات)
  primaryLight: '#2E6247',
  primaryDark: '#193928',
  secondary: '#3A6E53',        // Palm Leaf (أخضر هادئ)
  secondaryLight: '#4C8567',
  accent: '#C4A777',           // Desert Gold (ذهبي رملي خافت)
  accentLight: '#D8C39D',
  accentMuted: '#E2D4BD',
  textPrimary: '#2A2B27',      // Deep Earth for headers
  textSecondary: '#5D5E58',    // Earth subtext
  textMuted: '#8C8D85',
  border: '#DDD5C7',           // Soft sand border
  borderLight: '#E8E1D5',
  activeIndicator: '#234E38',
  badgeBackground: '#E3DDD0',
  badgeText: '#234E38',
  qiblaAlignedGlow: '#234E38',
  cardShadow: '#1C261F',
};

export const darkColors: ColorTheme = {
  background: '#1A1D1A',       // Dark Mode Desert Slate
  surface: '#242824',          // Dark Mode Sand Dunes
  surfaceVariant: '#2D322D',   // Elevated dark surface
  surfaceElevated: '#333A33',  // Top dark layer
  primary: '#3A6E53',          // Calmer palm leaf for dark readability
  primaryLight: '#4D8A6B',
  primaryDark: '#234E38',
  secondary: '#C4A777',        // Desert Gold accent in dark mode
  secondaryLight: '#D8C39D',
  accent: '#C4A777',           // Desert Gold
  accentLight: '#E2D4BD',
  accentMuted: '#4F4735',
  textPrimary: '#F2EFE9',      // Soft cream text
  textSecondary: '#B0B2A8',    // Sand-tinted subtext
  textMuted: '#7E8176',
  border: '#363C36',           // Muted dark border
  borderLight: '#2C322C',
  activeIndicator: '#C4A777',
  badgeBackground: '#2E352E',
  badgeText: '#D8C39D',
  qiblaAlignedGlow: '#3A6E53',
  cardShadow: '#000000',
};

export const PALETTE = {
  olive: '#234E38',
  palmLeaf: '#3A6E53',
  desertGold: '#C4A777',
  softSand: '#F7F4EE',
  sandDunes: '#EFE7DA',
  deepEarth: '#2A2B27',
  earthSubtext: '#5D5E58',
  desertSlate: '#1A1D1A',
};
