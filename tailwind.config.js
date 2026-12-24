/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#17324D',
          light: '#21466B',
          dark: '#0F2438',
        },
        primary: {
          DEFAULT: '#214A70',
          hover: '#183857',
          light: '#30628F',
          soft: '#EDF3F8',
        },
        offwhite: {
          DEFAULT: '#F6F7F9',
          warm: '#EEF1F5',
        },
        gold: {
          DEFAULT: '#F2A33A',
          hover: '#D98D26',
          soft: '#FEF4E5',
          muted: '#F7C67E',
        },
        softgray: {
          DEFAULT: '#E8EDF3',
          border: '#D8E0EA',
          text: '#536579',
          muted: '#7A8A9D',
        },
      },
      fontFamily: {
        arabic: ['"IBM Plex Sans Arabic"', '"Cairo"', 'system-ui', 'sans-serif'],
        display: ['"Cairo"', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        latin: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(23, 50, 77, 0.04), 0 1px 6px rgba(23, 50, 77, 0.03)',
        card: '0 2px 10px rgba(23, 50, 77, 0.05), 0 0 1px rgba(23, 50, 77, 0.08)',
        'card-hover': '0 10px 28px rgba(23, 50, 77, 0.1), 0 0 1px rgba(23, 50, 77, 0.08)',
        elevated: '0 18px 44px rgba(23, 50, 77, 0.15)',
      },
    },
  },
  plugins: [],
};
