/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        ink: '#202b27',
        pine: {
          DEFAULT: '#173b33',
          deep: '#102d27',
          light: '#2b554b',
        },
        cinnabar: {
          DEFAULT: '#b64232',
          dark: '#913227',
        },
        paper: {
          DEFAULT: '#f5f1e8',
          light: '#fbf9f4',
          dark: '#e8e1d3',
        },
        gold: '#bfa678',
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Songti SC', 'STSong', 'serif'],
        sans: ['"Noto Sans SC"', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
      maxWidth: {
        site: '1440px',
      },
      boxShadow: {
        image: '0 24px 70px rgba(20, 37, 31, 0.16)',
      },
    },
  },
  plugins: [],
}
