import cors from "cors";
import express from "express";

const app = express();
const webOrigin = process.env.WEB_ORIGIN;

if (!webOrigin) {
  throw new Error("WEB_ORIGIN must be set to the frontend origin");
}

let parsedWebOrigin: URL;

try {
  parsedWebOrigin = new URL(webOrigin);
} catch {
  throw new Error("WEB_ORIGIN must be a valid HTTP(S) origin");
}

if (
  !["http:", "https:"].includes(parsedWebOrigin.protocol) ||
  parsedWebOrigin.origin !== webOrigin
) {
  throw new Error("WEB_ORIGIN must be an HTTP(S) origin without a path or trailing slash");
}

app.use(
  cors({
    origin: (requestOrigin, callback) => {
      callback(null, requestOrigin === undefined || requestOrigin === webOrigin);
    },
  }),
);

app.get("/api/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

app.listen(port, "0.0.0.0", () => {
  console.log(`NoBrainQuiz API listening on port ${port}`);
});
