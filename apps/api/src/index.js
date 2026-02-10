import http from "http";
import app from "./app.js";
import { connectDb } from "./db.js";
import { env } from "./config/env.js";

const server = http.createServer(app);

(async () => {
  await connectDb(env.MONGO_URI);
  server.listen(env.PORT, () => {
    console.log(`[api] listening on http://localhost:${env.PORT}`);
  });
})().catch((err) => {
  console.error("[api] fatal startup error:", err);
  process.exit(1);
});
