import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";
import {
  requiresTournamentHistoryProof,
} from "@/lib/tournament-history-validation";
import { privateTournamentHistoryDocumentExists } from "@/lib/tournament-history-documents";

async function getReviewer(req: NextRequest) {
  const token = req.cookies.get("mba_token")?.value;
  const payload = token ? await verifyToken(token) : null;

  if (!payload || !["academy", "coach"].includes(payload.role)) {
    return null;
  }

  let academyId: number | null;
  if (payload.role === "academy") {
    const academy = await prisma.academy.findUnique({
      where: { userId: payload.id },
      select: { id: true },
    });
    academyId = academy?.id ?? null;
  } else {
    const coach = await prisma.coach.findUnique({
      where: { userId: payload.id },
      select: { academyId: true },
    });
    academyId = coach?.academyId ?? null;
  }

  return academyId
    ? { userId: payload.id, role: payload.role, academyId }
    : null;
}

export async function GET(req: NextRequest) {
  try {
    const reviewer = await getReviewer(req);
    if (!reviewer) {
      return NextResponse.json(
        { error: "An academy or an assigned coach account is required." },
        { status: 403 }
      );
    }

    const history = await prisma.boxer_tournament_history.findMany({
      where: {
        status: "PENDING_ACADEMY_REVIEW",
        boxer: { academyId: reviewer.academyId },
      },
      orderBy: [{ createdAt: "asc" }],
      include: {
        boxer: {
          select: {
            name: true,
            weight: true,
            weightCategory: true,
            user: { select: { membershipId: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, history });
  } catch (error) {
    console.error("GET /api/tournament-history/academy-review error:", error);
    return NextResponse.json(
      { error: "Failed to load tournament records for verification." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const reviewer = await getReviewer(req);
    if (!reviewer) {
      return NextResponse.json(
        { error: "An academy or an assigned coach account is required." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const historyId = Number(body?.historyId);
    const action = body?.action;

    if (!Number.isSafeInteger(historyId) || historyId <= 0) {
      return NextResponse.json(
        { error: "A valid tournament record is required." },
        { status: 400 }
      );
    }
    if (action !== "VERIFY" && action !== "REJECT") {
      return NextResponse.json(
        { error: "Action must be VERIFY or REJECT." },
        { status: 400 }
      );
    }

    const rejectionReason =
      typeof body?.rejectionReason === "string"
        ? body.rejectionReason.trim()
        : "";
    if (action === "REJECT" && !rejectionReason) {
      return NextResponse.json(
        { error: "A rejection reason is required." },
        { status: 400 }
      );
    }

    const record = await prisma.boxer_tournament_history.findFirst({
      where: {
        id: historyId,
        status: "PENDING_ACADEMY_REVIEW",
        boxer: { academyId: reviewer.academyId },
      },
      include: {
        boxer: { select: { userId: true } },
      },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Pending tournament record not found for your academy." },
        { status: 404 }
      );
    }

    if (
      action === "VERIFY" &&
      requiresTournamentHistoryProof({
        medal: record.medal || "NONE",
        position: record.position,
      }) &&
      !(await privateTournamentHistoryDocumentExists(
        record.documentPath,
        record.boxer.userId
      ))
    ) {
      return NextResponse.json(
        { error: "Official proof is required to verify a medal or placing claim." },
        { status: 400 }
      );
    }

    const reviewedAt = new Date();
    const result = await prisma.$transaction(async (tx) => {
      const updatedCount = await tx.boxer_tournament_history.updateMany({
        where: {
          id: record.id,
          status: "PENDING_ACADEMY_REVIEW",
        },
        data: {
          status: action === "VERIFY" ? "PENDING_REVIEW" : "REJECTED",
          rejectionReason: action === "REJECT" ? rejectionReason : null,
          academyReviewedBy: reviewer.userId,
          academyReviewedAt: reviewedAt,
          academyReviewerRole: reviewer.role.toUpperCase(),
        },
      });

      if (updatedCount.count !== 1) {
        return false;
      }

      await tx.notification.create({
        data: {
          userId: record.boxer.userId,
          title:
            action === "VERIFY"
              ? "Tournament Record Verified"
              : "Tournament Record Rejected",
          message:
            action === "VERIFY"
              ? `Your tournament record "${record.tournamentName}" was verified by your ${reviewer.role}. It is now awaiting association approval.`
              : `Your tournament record "${record.tournamentName}" was rejected by your ${reviewer.role}. Reason: ${rejectionReason}`,
        },
      });

      return true;
    });

    if (!result) {
      return NextResponse.json(
        { error: "This tournament record has already been reviewed." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        action === "VERIFY"
          ? "Record verified and sent for association approval."
          : "Record rejected.",
    });
  } catch (error) {
    console.error("PATCH /api/tournament-history/academy-review error:", error);
    return NextResponse.json(
      { error: "Unable to update this tournament record." },
      { status: 500 }
    );
  }
}
