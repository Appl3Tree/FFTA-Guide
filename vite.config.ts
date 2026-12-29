import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function productionCspPlugin(): Plugin {
  return {
    name: "ffta-production-csp",
    apply: "build",
    transformIndexHtml(html) {
      const rawAuthDomain = (process.env.VITE_FIREBASE_AUTH_DOMAIN ?? "").trim();
      const safeAuthHost =
        rawAuthDomain && /^[a-z0-9.-]+$/i.test(rawAuthDomain)
          ? `https://${rawAuthDomain}`
          : "https://ff-guides.firebaseapp.com";
      const csp = [
        "default-src 'self'",
        "script-src 'self' https://apis.google.com",
        "style-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        `connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com ${safeAuthHost}`,
        `frame-src 'self' ${safeAuthHost} https://accounts.google.com`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join("; ");

      return html.replace(
        "<!-- __PRODUCTION_CSP__ -->",
        `<meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), productionCspPlugin()],
  base: "/FFTA-Guide/",
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/firebase") || id.includes("node_modules/@firebase")) {
            return "firebase-vendor";
          }
          if (id.includes("node_modules/react") || id.includes("node_modules/lucide-react")) {
            return "react-vendor";
          }
          if (id.includes("/src/data/shops")) {
            return "encyclopedia-shops";
          }
          if (
            id.includes("/src/data/equipment") ||
            id.includes("/src/data/bestiary") ||
            id.includes("/src/data/jobs")
          ) {
            return "encyclopedia-data";
          }
          if (id.includes("/src/data/guide")) {
            return "guide-data";
          }
          return undefined;
        },
      },
    },
  },
});
