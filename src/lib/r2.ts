import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_URL
  );
}

function getR2Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export async function uploadAssetFile(
  buffer: Buffer,
  originalName: string,
  contentType: string,
  folder: "quotes" | "profiles" | "accessories" | "cad" = "quotes"
): Promise<{ url: string; storage: "r2" | "local" }> {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, "") || ".bin";
  const safeBase = path
    .basename(originalName, path.extname(originalName))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .slice(0, 40);
  const uniqueId = crypto.randomBytes(4).toString("hex");
  const fileName = `${Date.now()}-${safeBase || "file"}-${uniqueId}${ext}`;
  const key = `${folder}/${fileName}`;

  if (isR2Configured()) {
    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );
    const baseUrl = process.env.R2_PUBLIC_URL!.replace(/\/+$/, "");
    return {
      url: `${baseUrl}/${key}`,
      storage: "r2",
    };
  }

  // Fallback lưu local trong /public/uploads khi chưa cấu hình R2
  const localDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(localDir, { recursive: true });
  await writeFile(path.join(localDir, fileName), buffer);

  return {
    url: `/uploads/${folder}/${fileName}`,
    storage: "local",
  };
}
