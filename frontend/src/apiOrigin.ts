export function requireApiOrigin(value: string | undefined): string {
  if (!value) {
    throw new Error("VITE_API_BASE_URL must be set to the API's public origin");
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("VITE_API_BASE_URL must be a valid HTTP(S) origin");
  }

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.origin !== value
  ) {
    throw new Error("VITE_API_BASE_URL must be an HTTP(S) origin without a path or trailing slash");
  }

  return url.origin;
}
