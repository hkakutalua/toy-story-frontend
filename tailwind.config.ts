import type { Config } from 'tailwindcss'

export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'toy-blue': '#1E90FF',
        'toy-yellow': '#FFD700',
        'toy-red': '#DC143C',
        'toy-green': '#228B22',
      }
    },
  },
  plugins: [],
} satisfies Config
