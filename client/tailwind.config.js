/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0f0f1a",
          900: "#14172a",
          800: "#1d2240",
          700: "#29305a",
        },
        brand: {
          400: "#8576ff",
          500: "#6c5ce7",
          600: "#5646d2",
        },
        mint: {
          500: "#00b894",
        },
        ember: {
          500: "#ff9f43",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "system-ui", "sans-serif"],
        body: ["IBM Plex Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 60px rgba(15, 15, 26, 0.35)",
      },
      backgroundImage: {
        aurora:
          "radial-gradient(circle at top left, rgba(108,92,231,0.35), transparent 32%), radial-gradient(circle at top right, rgba(0,184,148,0.18), transparent 28%), linear-gradient(160deg, #0f0f1a 0%, #171c33 45%, #101220 100%)",
      },
    },
  },
  plugins: [],
};

