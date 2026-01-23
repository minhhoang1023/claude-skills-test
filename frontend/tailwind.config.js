/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0F0F0F',
        primary: '#8B5CF6',
        accent: '#FACC15',
        surface: '#1A1A1A',
        'surface-light': '#2A2A2A',
      },
      boxShadow: {
        'glow-yellow': '0 0 20px rgba(250, 204, 21, 0.4)',
        'glow-purple': '0 0 20px rgba(139, 92, 246, 0.4)',
      },
    },
  },
  plugins: [],
};
