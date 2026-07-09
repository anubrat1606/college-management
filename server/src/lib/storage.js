import { fileURLToPath } from "url";
import { dirname, join, extname } from "path";
import { mkdirSync, createReadStream, existsSync } from "fs";
import { writeFile } from "fs/promises";
import { nanoid } from "nanoid";

// Pluggable blob storage for uploaded files.
//  - default: local disk (server/uploads) — great for dev / single node.
//  - when S3_BUCKET is set: any S3-compatible store (AWS S3, Cloudflare R2,
//    Backblaze B2, MinIO). Durable + shared across instances.
const __dirname = dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = join(__dirname, "..", "..", "uploads");

const useS3 = !!process.env.S3_BUCKET;
const BUCKET = process.env.S3_BUCKET;
export const storageDriver = useS3 ? "s3" : "disk";

if (!useS3) mkdirSync(UPLOAD_DIR, { recursive: true });

let _client;
async function client() {
  if (_client) return _client;
  const { S3Client } = await import("@aws-sdk/client-s3");
  _client = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined, // set for R2/B2/MinIO; omit for AWS
    forcePathStyle: !!process.env.S3_ENDPOINT,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  });
  return _client;
}

// store a multer (memory) file, return the generated object key
export async function saveUpload(file) {
  const key = `${Date.now()}_${nanoid(8)}${extname(file.originalname).slice(0, 8)}`;
  if (useS3) {
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    await (await client()).send(new PutObjectCommand({
      Bucket: BUCKET, Key: key, Body: file.buffer, ContentType: file.mimetype,
    }));
  } else {
    await writeFile(join(UPLOAD_DIR, key), file.buffer);
  }
  return key;
}

// return a readable stream for an object key, or null if missing
export async function getObjectStream(key) {
  if (useS3) {
    const { GetObjectCommand } = await import("@aws-sdk/client-s3");
    try {
      const out = await (await client()).send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
      return out.Body; // Node.js Readable
    } catch {
      return null;
    }
  }
  const p = join(UPLOAD_DIR, key);
  return existsSync(p) ? createReadStream(p) : null;
}
