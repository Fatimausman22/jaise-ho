import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { saveUploadedFile } from "@/lib/storage/upload";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const collabSchema = z.object({
  applicantName: z.string().trim().min(2, "Your name is required.").max(120),
  email: z.string().trim().email("A valid email address is required.").max(160),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  brandName: z.string().trim().max(120).optional().or(z.literal("")),
  collaborationType: z.enum([
    "brand_partnership",
    "independent_designer",
    "artist_illustrator",
    "creator_influencer",
    "other",
  ]),
  ideaTitle: z.string().trim().min(3, "Please provide a title for your idea.").max(160),
  description: z.string().trim().min(20, "Please describe your idea (at least 20 characters).").max(3000),
  targetCategory: z.string().trim().min(2, "Target category is required.").max(100),
  portfolioUrl: z.string().trim().url("Enter a valid URL starting with https://").optional().or(z.literal("")),
  rightsConsent: z.literal(true, {
    errorMap: () => ({ message: "You must confirm you have rights to submit this material." }),
  }),
  contactConsent: z.literal(true, {
    errorMap: () => ({ message: "You must consent to be contacted regarding this submission." }),
  }),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`collab:${ip}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions from your connection. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const contentType = request.headers.get("content-type") || "";
    let fields: Record<string, unknown> = {};
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      fields = {
        applicantName: String(fd.get("applicantName") || ""),
        email: String(fd.get("email") || ""),
        phone: String(fd.get("phone") || ""),
        brandName: String(fd.get("brandName") || ""),
        collaborationType: String(fd.get("collaborationType") || ""),
        ideaTitle: String(fd.get("ideaTitle") || ""),
        description: String(fd.get("description") || ""),
        targetCategory: String(fd.get("targetCategory") || ""),
        portfolioUrl: String(fd.get("portfolioUrl") || ""),
        rightsConsent: fd.get("rightsConsent") === "true" || fd.get("rightsConsent") === "on",
        contactConsent: fd.get("contactConsent") === "true" || fd.get("contactConsent") === "on",
      };
      const maybeFile = fd.get("attachment");
      if (maybeFile instanceof File && maybeFile.size > 0) {
        uploadedFile = maybeFile;
      }
    } else {
      fields = await request.json();
    }

    const parsed = collabSchema.safeParse(fields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all required fields." },
        { status: 400 }
      );
    }

    let savedFile = null;
    if (uploadedFile) {
      try {
        savedFile = await saveUploadedFile(uploadedFile, "collaborations", {
          allowPdf: true,
          maxBytes: 5 * 1024 * 1024,
        });
      } catch (e) {
        return NextResponse.json(
          { error: e instanceof Error ? e.message : "Invalid attachment file." },
          { status: 400 }
        );
      }
    }

    const db = getDb();
    const submissionId = crypto.randomUUID();
    const d = parsed.data;

    db.prepare(
      `INSERT INTO collaboration_submissions
       (id, applicant_name, email, phone, brand_name, collaboration_type, idea_title, description,
        target_category, portfolio_url, rights_consent, contact_consent, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 'new')`
    ).run(
      submissionId,
      d.applicantName,
      d.email.toLowerCase(),
      d.phone || null,
      d.brandName || null,
      d.collaborationType,
      d.ideaTitle,
      d.description,
      d.targetCategory,
      d.portfolioUrl || null
    );

    if (savedFile) {
      db.prepare(
        `INSERT INTO collaboration_files (id, submission_id, file_name, file_url, mime_type, size_bytes)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        submissionId,
        savedFile.fileName,
        savedFile.fileUrl,
        savedFile.mimeType,
        savedFile.sizeBytes
      );
    }

    return NextResponse.json(
      {
        ok: true,
        submissionId,
        message:
          "Thank you! Your collaboration proposal has been saved privately for our team to review. Submitting does not transfer ownership of your work.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save collaboration submission." },
      { status: 500 }
    );
  }
}
