import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

const ATRIA_BASE_URL = process.env.ATRIA_BASE_URL!;
const ATRIA_API_KEY = process.env.ATRIA_API_KEY!;

async function getAtriaFileId(fileUrl: string): Promise<string | null> {
  // Atria URL format: https://domain/api/serve/uuid.ext
  const match = fileUrl.match(/\/api\/serve\/([^.]+)/);
  return match ? match[1] : null;
}

async function getSignedUrl(fileId: string): Promise<string> {
  const res = await fetch(`${ATRIA_BASE_URL}/api/v1/files/${fileId}/signed-url`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${ATRIA_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ttlSeconds: 300 }),
  });

  if (!res.ok) throw new Error(`Atria signed URL failed: ${res.status}`);
  const data = await res.json();
  return data.url as string;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.cookies.get("mba_token")?.value;
    const payload = token ? await verifyToken(token) : null;
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    const historyId = Number(id);
    if (!Number.isSafeInteger(historyId) || historyId <= 0) {
      return NextResponse.json({ error: "Invalid document." }, { status: 400 });
    }

    const history = await prisma.boxer_tournament_history.findUnique({
      where: { id: historyId },
      select: {
        documentPath: true,
        documentName: true,
        boxer: { select: { userId: true } },
      },
    });

    if (!history?.documentPath || !history.documentName) {
      return NextResponse.json({ error: "Supporting document not found." }, { status: 404 });
    }

    const isOwner = payload.role === "boxer" && payload.id === history.boxer.userId;
    const isReviewer = payload.role === "superadmin";
    if (!isOwner && !isReviewer) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    // Atria URL — generate signed URL and redirect
    if (history.documentPath.startsWith("http")) {
      const fileId = await getAtriaFileId(history.documentPath);
      if (!fileId) {
        return NextResponse.json({ error: "Supporting document is unavailable." }, { status: 404 });
      }
      const signedUrl = await getSignedUrl(fileId);
      return NextResponse.redirect(signedUrl);
    }

    return NextResponse.json({ error: "Supporting document is unavailable." }, { status: 404 });
  } catch (error) {
    console.error("Tournament history document access failed:", error);
    return NextResponse.json(
      { error: "Unable to retrieve the supporting document." },
      { status: 500 }
    );
  }
}
