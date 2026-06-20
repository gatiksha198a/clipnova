import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      screens: {
        xs: '480px',
      },
      colors: {
        bg: '#070606',
        surface: '#15110f',
        primary: '#e11d48',
        accent: '#facc15',
      },
      boxShadow: {
        glow: '0 0 70px rgba(250, 204, 21, 0.18)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
