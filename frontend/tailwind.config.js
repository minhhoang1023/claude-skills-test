/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'deep-space': '#0A0A0B',
        'void-black': '#111113',
        'electric-indigo': '#4F46E5',
        'fusion-purple': '#7C3AED',
        'cosmic-teal': '#06B6D4',
        'magenta-burst': '#9333EA',
        'cool-gray': '#6B7280',
        'cloud-white': '#F5F5F5',
      },
      fontFamily: {
        'space-grotesk': ['Space Grotesk', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-rocket': 'linear-gradient(to top, #4F46E5 0%, #6366F1 30%, #7C3AED 70%, #5B21B6 100%)',
        'gradient-up': 'linear-gradient(to top, #4F46E5, #3B82F6, #2563EB)',
        'gradient-indigo-purple': 'linear-gradient(to top, #4F46E5, #7C3AED)',
      },
      boxShadow: {
        'glow-indigo': '0 0 20px rgba(79, 70, 229, 0.4)',
        'glow-purple': '0 0 20px rgba(124, 58, 237, 0.4)',
        'glow-teal': '0 0 20px rgba(6, 182, 212, 0.3)',
      },
    },
  },
  plugins: [],
};
