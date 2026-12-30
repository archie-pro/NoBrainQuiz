export function requireWebOrigin(value: string | undefined): string {
  if (!value) {
    throw new Error("WEB_ORIGIN must be set to the frontend origin");
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error("WEB_ORIGIN must be a valid HTTP(S) origin");
  }

  if (!["http:", "https:"].includes(url.protocol) || url.origin !== value) {
    throw new Error("WEB_ORIGIN must be an HTTP(S) origin without a path or trailing slash");
  }

  return value;
}

export function resolvePort(value: string | undefined): number {
  const port = Number(value ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }

  return port;
}
