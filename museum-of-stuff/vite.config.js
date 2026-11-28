import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  root: "client",
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: { "/socket.io": { target: "http://localhost:3001", ws: true } },
  },
  build: { outDir: "../dist", emptyOutDir: true },
});
