export const brand = {
  name: import.meta.env.VITE_APP_NAME || "MINZA",
  tagline: "Business operations, unified",
  // Purple & Cream palette - N-able inspired
  primaryColor: "#56418e",      // Purple-600
  primaryHover: "#422d75",      // Purple-700
  primaryLight: "#e4dff3",      // Purple-100
  secondaryColor: "#a855f7",    // Accent purple-500
  accentColor: "#9333ea",       // Accent purple-600
  creamColor: "#faf6ec",        // Cream-100
  creamDark: "#f3ebe1",         // Cream-200
  gradientFrom: "#422d75",      // Purple-700
  gradientTo: "#9333ea",        // Accent purple-600
  gradientCtaFrom: "#a855f7",   // Accent purple-500
  gradientCtaTo: "#9333ea",     // Accent purple-600
} as const;