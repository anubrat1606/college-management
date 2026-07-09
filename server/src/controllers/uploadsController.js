import multer from "multer";
import { fileURLToPath } from "url";
import { dirname, join, extname } from "path";
import { mkdirSync, createReadStream, existsSync } from "fs";
import { nanoid } from "nanoid";
import { createFileRecord, getFile, setUserAvatar } from "../data/store.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = join(__dirname, "..", "..", "uploads");
mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = new Set([
  "application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain", "application/zip",
  "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${Date.now()}_${nanoid(6)}${extname(file.originalname).slice(0, 8)}`),
});

// shared multer instance — 8MB cap, allow-list of types
const uploader = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ALLOWED.has(file.mimetype)),
});
export const upload = uploader.single("file");
export const uploadDocuments = uploader.array("documents", 5); // for the public apply form

// surface multer errors (size/type) as clean JSON
export function uploadErrors(err, _req, res, next) {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "File too large (max 8MB)" : err.message });
  if (err) return res.status(400).json({ error: err.message });
  next();
}

// POST /api/uploads?kind=submission|document
export async function uploadFile(req, res) {
  if (!req.file) return res.status(400).json({ error: "No file, or unsupported type" });
  const rec = await createFileRecord({
    ownerId: req.user.id, kind: req.query.kind || "document",
    originalName: req.file.originalname, storedName: req.file.filename,
    mime: req.file.mimetype, size: req.file.size,
  });
  res.status(201).json({ id: rec.id, name: rec.originalName, size: rec.size });
}

// GET /api/files/:id — access-controlled serving
export async function serveFile(req, res) {
  const f = await getFile(req.params.id);
  if (!f) return res.status(404).json({ error: "Not found" });
  const u = req.user;
  const isStaff = ["university", "college", "hod", "faculty"].includes(u.role);
  const canView = f.kind === "avatar" || f.ownerId === u.id || isStaff;
  if (!canView) return res.status(403).json({ error: "Forbidden" });
  const path = join(UPLOAD_DIR, f.storedName);
  if (!existsSync(path)) return res.status(404).json({ error: "File missing on disk" });
  res.setHeader("Content-Type", f.mime);
  res.setHeader("Content-Disposition", `inline; filename="${f.originalName.replace(/"/g, "")}"`);
  createReadStream(path).pipe(res);
}

// GET /api/public/avatar/:id — PUBLIC, avatars only (safe to load via <img>)
export async function serveAvatar(req, res) {
  const f = await getFile(req.params.id);
  if (!f || f.kind !== "avatar") return res.status(404).end();
  const path = join(UPLOAD_DIR, f.storedName);
  if (!existsSync(path)) return res.status(404).end();
  res.setHeader("Content-Type", f.mime);
  res.setHeader("Cache-Control", "public, max-age=86400");
  createReadStream(path).pipe(res);
}

// POST /api/me/avatar (multipart image)
export async function setAvatar(req, res) {
  if (!req.file) return res.status(400).json({ error: "No image, or unsupported type" });
  if (!req.file.mimetype.startsWith("image/")) return res.status(400).json({ error: "Avatar must be an image" });
  const rec = await createFileRecord({
    ownerId: req.user.id, kind: "avatar", originalName: req.file.originalname,
    storedName: req.file.filename, mime: req.file.mimetype, size: req.file.size,
  });
  const user = await setUserAvatar(req.user.id, rec.id);
  res.json({ avatarFileId: rec.id, user });
}
