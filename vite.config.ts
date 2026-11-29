import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import path from "path"
import { visualizer } from "rollup-plugin-visualizer"
import { defineConfig } from "vite"
import { seoPages } from "./build/seoPages"

// Only libraries every visitor page needs. The rich-text editor, TipTap and
// KaTeX are deliberately left out: a manual chunk also absorbs its
// dependencies, which made every page preload the ~2 MB editor bundle.
// Unlisted, they stay in the lazily loaded admin chunks.
// Patterns end with "/" so they match whole package folders only:
// "/node_modules/react/" must not match "/node_modules/reactjs-tiptap-editor/".
const chunkDef: Record<string, string[]> = {
  "vendor-zod": ["/node_modules/zod/"],
  "vendor-firebase": ["/node_modules/firebase/", "/node_modules/@firebase/"],
  "vendor-react-radix": [
    "/node_modules/react/",
    "/node_modules/react-dom/",
    "/node_modules/scheduler/",
    "/node_modules/radix-ui/",
    "/node_modules/@radix-ui/",
  ],
}

function manualChunks(id: string) {
  if (!id.includes("/node_modules/")) return
  // The editor's own nested dependencies stay with the lazily loaded editor
  if (id.includes("/node_modules/reactjs-tiptap-editor/")) return

  for (const [chunkName, modules] of Object.entries(chunkDef)) {
    if (modules.some((module) => id.includes(module))) {
      return chunkName
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    seoPages(),
    visualizer({
      filename: "dist/stats.html",
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: manualChunks,
      },
    },
  },
})
