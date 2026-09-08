/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: "#04060a",
        ink: "#0a0e14",
        panel: "#0f141c",
        hairline: "#232a35",
        ember: "#ff6a1b",
        cyan: "#34c6e6",
        amber: "#ffb35c",
        bone: "#ede4d8",
        ash: "#7c8794",
      },
      fontFamily: {
        display: ['"Anton"', "Haettenschweiler", '"Arial Narrow"', "sans-serif"],
        body: ['"Space Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        cinematic: "cubic-bezier(.19,1,.22,1)",
      },
      keyframes: {
        grainShift: {
          "0%": { transform: "translate(0,0)" },
          "33%": { transform: "translate(-3%,2%)" },
          "66%": { transform: "translate(2%,-3%)" },
        },
      },
      animation: {
        grain: "grainShift 0.9s steps(3) infinite",
      },
    },
  },
  plugins: [],
};
