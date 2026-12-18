import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_DOC_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

export interface SavedUpload {
  fileName: string;
  fileUrl: string;
  mimeType: string;
  sizeBytes: number;
}

export async function saveUploadedFile(
  file: File,
  folder: "products" | "collaborations",
  options?: { allowPdf?: boolean; maxBytes?: number }
): Promise<SavedUpload> {
  const maxBytes = options?.maxBytes ?? 5 * 1024 * 1024; // 5 MB default
  const allowed = options?.allowPdf ? ALLOWED_DOC_MIMES : ALLOWED_IMAGE_MIMES;

  if (!allowed.has(file.type)) {
    throw new Error(
      options?.allowPdf
        ? "Only JPG, PNG, WebP, or PDF files are allowed."
        : "Only JPG, PNG, or WebP images are allowed."
    );
  }

  if (file.size <= 0 || file.size > maxBytes) {
    throw new Error(`File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  }

  const ext = EXT_BY_MIME[file.type];
  if (!ext) {
    throw new Error("Unsupported file extension.");
  }

  const safeId = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
  const targetDir = path.resolve(process.cwd(), "public", "uploads", folder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(targetDir, safeId), buffer);

  return {
    fileName: file.name.replace(/[^\w.\- ]+/g, "_").slice(0, 120),
    fileUrl: `/uploads/${folder}/${safeId}`,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}
