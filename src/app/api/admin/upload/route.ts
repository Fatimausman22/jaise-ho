import { NextResponse } from "next/server";
import { assertAdminApi, logAdminAction } from "@/lib/auth/admin-guard";
import { saveUploadedFile } from "@/lib/storage/upload";

export async function POST(request: Request) {
  const guard = await assertAdminApi();
  if (!guard.ok) return guard.response;

  try {
    const fd = await request.formData();
    const file = fd.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    const saved = await saveUploadedFile(file, "products", { allowPdf: false, maxBytes: 5 * 1024 * 1024 });
    logAdminAction(guard.admin.id, "upload.product_image", "upload", saved.fileUrl, {
      fileName: saved.fileName,
      sizeBytes: saved.sizeBytes,
    });
    return NextResponse.json({ ok: true, ...saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
