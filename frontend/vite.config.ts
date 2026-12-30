import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const { VITE_API_BASE_URL: apiOrigin } = loadEnv(mode, process.cwd(), "VITE_");

  if (!apiOrigin) {
    throw new Error("VITE_API_BASE_URL must be set to the API's public origin");
  }

  let parsedApiOrigin: URL;

  try {
    parsedApiOrigin = new URL(apiOrigin);
  } catch {
    throw new Error("VITE_API_BASE_URL must be a valid HTTP(S) origin");
  }

  if (
    !["http:", "https:"].includes(parsedApiOrigin.protocol) ||
    parsedApiOrigin.origin !== apiOrigin
  ) {
    throw new Error("VITE_API_BASE_URL must be an HTTP(S) origin without a path or trailing slash");
  }

  return {
    plugins: [react()],
    server: {
      strictPort: true,
    },
  };
});
