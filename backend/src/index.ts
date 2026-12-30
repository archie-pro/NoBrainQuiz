import cors from "cors";
import express from "express";
import { requireWebOrigin, resolvePort } from "./config.js";

const webOrigin = requireWebOrigin(process.env.WEB_ORIGIN);
const port = resolvePort(process.env.PORT);
const app = express();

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

app.listen(port, "0.0.0.0", () => {
  console.log(`NoBrainQuiz API listening on port ${port}`);
});
