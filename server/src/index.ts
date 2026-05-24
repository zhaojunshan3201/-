import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { getDb, initDb } from "./db";
import authRoutes from "./routes/auth";
import forumRoutes from "./routes/forum";
import dataRoutes from "./routes/data";
import uploadRoutes from "./routes/upload";
import contentRoutes from "./routes/content";
import dutyRoutes from "./routes/duty";
import measureRoutes from "./routes/measure";
import steamInjectionRoutes from "./routes/steam-injection";
import comparisonRoutes from "./routes/comparison";
import zhuchuanRoutes from "./routes/zhuchuan";
import commentsRoutes from "./routes/comments";
import likesRoutes from "./routes/likes";
import attendanceRoutes from "./routes/attendance";
import bcrypt from "bcryptjs";
import http from "http";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 4000;
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use("/uploads", express.static(uploadDir));

app.use("/api/auth", authRoutes);
app.use("/api/forum", forumRoutes);
app.use("/api", dataRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/duty", dutyRoutes);
app.use("/api/measure", measureRoutes);
app.use("/api/steam-injection", steamInjectionRoutes);
app.use("/api/comparison", comparisonRoutes);
app.use("/api/zhuchuan", zhuchuanRoutes);
app.use("/api", commentsRoutes);
app.use("/api", likesRoutes);
app.use("/api/attendance", attendanceRoutes);

// Proxy GS production analysis APIs (port 3000)
const GS_TARGET = process.env.GS_API_TARGET || "http://localhost:3002";
app.use("/api/gs", (req, res) => {
  const targetUrl = new URL("/api" + req.url, GS_TARGET);
  const isUpload = req.headers["content-type"]?.includes("multipart/form-data");
  const options: http.RequestOptions = {
    hostname: targetUrl.hostname,
    port: targetUrl.port,
    path: targetUrl.pathname + targetUrl.search,
    method: req.method,
    headers: { ...req.headers, host: targetUrl.host }
  };
  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
    proxyRes.pipe(res);
  });
  proxyReq.on("error", () => res.status(502).json({ success: false, message: "GS后端服务未启动" }));
  if (isUpload) {
    req.pipe(proxyReq);
  } else {
    if (req.body && typeof req.body === "object" && Object.keys(req.body).length > 0) {
      proxyReq.write(JSON.stringify(req.body));
    }
    proxyReq.end();
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

async function bootstrap() {
  await initDb();
  await ensureAdminUser();
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

async function ensureAdminUser() {
  const db = await getDb();
  const defaultAdmin = process.env.ADMIN_USERNAME || "admin";
  const defaultPassword = process.env.ADMIN_PASSWORD || "admin123";
  const row = await db.get("SELECT id FROM users WHERE username=?", [defaultAdmin]);
  if (row) return;
  const passwordHash = await bcrypt.hash(defaultPassword, 10);
  await db.run(
    "INSERT INTO users (username, password_hash, role) VALUES (?,?,?)",
    [defaultAdmin, passwordHash, "admin"]
  );
  console.log(`Default admin created: ${defaultAdmin} / ${defaultPassword}`);
}

bootstrap().catch((err) => {
  console.error("启动失败", err);
  process.exit(1);
});
