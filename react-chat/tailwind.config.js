// import type { Config } from 'tailwindcss'

import colors from 'tailwindcss/colors'
module.exports = {
  content: [
    "./public/index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ...colors,
        "gray-1": "#7E7E7E",
        "gray-2": "#D5D5D5",
        "gray-3": "#1D1D1D",
        "gray-10": "#F2F2F2",
        "gray-20": "#7E7E7E",
        "gray-700":"#5D5D5D",
        "slate-50": "#F8FAFC",
        "slate-300": "#CBD5E1",
        "slate-600": "#475569",
        "slate-800": "#1E293B",
        "slate-950": "#020617",
        "green-10": "#3AB660",
        "green-20": "#35A657",
        "green-30": "#38B65F",
        "green-700": "#15803D",
        "green-550": "#38B65F",
        "blue-10": "#455FB9",
        "primary-1": "#fff"
      },

      fontFamily: {
        satisfyregular: ["var(--font-satisfy)", "sans-serif"],
        interregular: ["var(--font-interregular)", "sans-serif"],
        interitalic: ["var(--font-interitalic)", "sans-serif"],
        interbold: ["var(--font-interbold)", "sans-serif"],
        intermedium: ["var(--font-intermedium)", "sans-serif"],
        interextrabold: ["var(--font-interextrabold)", "sans-serif"],
        notoregular: ["var(--font-notoregular)", "sans-serif"],
        notomedium: ["var(--font-notomedium)", "sans-serif"],
        notosemibold: ["var(--font-notosemibold)", "sans-serif"],
        notobold: ["var(--font-notobold)", "sans-serif"],
        
        
        
      },

      backgroundColor: {
        'bg-searchinput': '#E9EBF1',
        'bg-input':'#F2F2F2'
      }
      
    },
  },

  screens: {
    xs: "480px",
    sm: "768px",
    lg: "1060px", 
    xl: "1536px" 
  },
  plugins: [require("@tailwindcss/forms")],
}
