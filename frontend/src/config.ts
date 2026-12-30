import { requireApiOrigin } from "./apiOrigin";

const apiOrigin = requireApiOrigin(import.meta.env.VITE_API_BASE_URL);

export const healthUrl = `${apiOrigin}/api/health`;
