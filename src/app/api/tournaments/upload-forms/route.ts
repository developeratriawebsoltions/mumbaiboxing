import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import {
  atriaUpload,
  AtriaUploadConfigurationError,
} from "@/lib/upload";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  const payload = await verifyToken(req.cookies.get("mba_token")?.value ?? "").catch(() => null);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await req.formData();
    const urls: Record<string, string> = {};

    for (const [key, value] of formData.entries()) {
      if (!(value instanceof File) || value.size === 0) continue;
      const buffer = Buffer.from(await value.arrayBuffer());
      const ext = value.type.startsWith("image/") ? (value.type === "image/png" ? "png" : value.type === "image/webp" ? "webp" : "jpg") : "pdf";
      const url = await atriaUpload(buffer, `${key}-${randomUUID()}.${ext}`, value.type);
      urls[key] = url;
    }

    return NextResponse.json({ urls });
  } catch (error) {
    console.error("Tournament form upload failed:", error);
    if (error instanceof AtriaUploadConfigurationError) {
      return NextResponse.json(
        { error: "File uploads are not configured on the server." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Could not upload tournament forms." },
      { status: 502 }
    );
  }
}
