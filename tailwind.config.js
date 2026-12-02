/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo Bhaijaan 2"', 'Tajawal', 'system-ui', 'sans-serif'],
        body: ['Tajawal', '"Baloo Bhaijaan 2"', 'system-ui', 'sans-serif'],
      },
      colors: {
        feather: { DEFAULT: '#58CC02', lip: '#46A302' },
        sky: { DEFAULT: '#1CB0F6', lip: '#1899D6' },
        sun: { DEFAULT: '#FFC800', lip: '#E5B400' },
        fox: { DEFAULT: '#FF9600', lip: '#CC7800' },
        berry: { DEFAULT: '#FF4B4B', lip: '#D93636' },
        lav: { DEFAULT: '#CE82FF', lip: '#A560E8' },
        ink: '#3C3C3C',
      },
    },
  },
  plugins: [],
};
