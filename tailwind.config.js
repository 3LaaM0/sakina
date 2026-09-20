/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          light: '#F7F4EE',    // Soft Sand (رمل ناعم)
          dune: '#EFE7DA',     // Sand Dunes (رملي كريمي)
          surface: '#E5DCCF',  // Deeper sand surface
          border: '#DDD5C7',   // Muted sand border
        },
        dark: {
          slate: '#1A1D1A',    // Dark Mode Desert Slate
          card: '#242824',     // Dark Mode Dunes Card
          surface: '#2F342F',  // Elevated Dark Surface
          border: '#383E38',   // Subtle dark border
        },
        olive: {
          DEFAULT: '#234E38',  // Oasis Olive (أخضر الواحات)
          light: '#2E6247',
          dark: '#1A3B2A',
        },
        palm: {
          DEFAULT: '#3A6E53',  // Palm Leaf (أخضر هادئ)
          light: '#4B8B6A',
          dark: '#2B523E',
        },
        gold: {
          DEFAULT: '#C4A777',  // Desert Gold (ذهبي رملي خافت)
          light: '#D8C39D',
          dark: '#A88C5C',
        },
        earth: {
          header: '#2A2B27',   // Deep Earth for headers
          subtext: '#5D5E58',  // Earth Subtext
          darkHeader: '#F2EFE9',
          darkSubtext: '#A8A9A2',
        }
      },
      fontFamily: {
        amiri: ['Amiri', 'serif'],
        readex: ['ReadexPro', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
