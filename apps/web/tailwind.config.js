/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // We can add custom extension styles or custom colors if needed, but Tailwind classes will work out of the box.
      },
    },
  },
  plugins: [],
}
