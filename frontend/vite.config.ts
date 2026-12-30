import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { requireApiOrigin } from "./src/apiOrigin.ts";

export default defineConfig(({ mode }) => {
  const { VITE_API_BASE_URL } = loadEnv(mode, process.cwd(), "VITE_");
  requireApiOrigin(VITE_API_BASE_URL);

  return {
    plugins: [react()],
    server: {
      strictPort: true,
    },
  };
});
