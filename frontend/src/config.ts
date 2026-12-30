const apiOrigin = new URL(import.meta.env.VITE_API_BASE_URL).origin;

export const healthUrl = `${apiOrigin}/api/health`;
