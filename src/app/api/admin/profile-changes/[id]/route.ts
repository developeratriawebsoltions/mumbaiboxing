import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const payload = await verifyToken(req.cookies.get("mba_token")?.value ?? "");
  if (!payload || !["admin", "superadmin"].includes(payload.role)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const requestId = Number(id);
    if (!Number.isSafeInteger(requestId) || requestId <= 0) {
      return NextResponse.json({ error: "Invalid request ID." }, { status: 400 });
    }

    const body = await req.json();
    const action = body?.action;
    if (action !== "APPROVE" && action !== "REJECT") {
      return NextResponse.json(
        { error: "Action must be APPROVE or REJECT." },
        { status: 400 }
      );
    }

    const rejectionReason =
      typeof body?.rejectionReason === "string"
        ? body.rejectionReason.trim()
        : "";
    if (action === "REJECT" && !rejectionReason) {
      return NextResponse.json(
        { error: "A reason is required when rejecting a profile change." },
        { status: 400 }
      );
    }

    const reviewedAt = new Date();
    const updated = await prisma.$transaction(async (tx) => {
      const request = await tx.boxer_profile_change_request.findUnique({
        where: { id: requestId },
        include: {
          boxer: {
            select: { id: true, userId: true },
          },
        },
      });

      if (!request || request.status !== "PENDING" || request.pendingBoxerId === null) {
        throw new Error("PROFILE_CHANGE_ALREADY_REVIEWED");
      }

      const claim = await tx.boxer_profile_change_request.updateMany({
        where: {
          id: request.id,
          status: "PENDING",
          pendingBoxerId: request.boxerId,
        },
        data: {
          status: action === "APPROVE" ? "APPROVED" : "REJECTED",
          pendingBoxerId: null,
          reviewedAt,
          reviewedBy: Number(payload.id),
          rejectionReason: action === "REJECT" ? rejectionReason : null,
        },
      });

      if (claim.count !== 1) {
        throw new Error("PROFILE_CHANGE_ALREADY_REVIEWED");
      }

      if (action === "APPROVE") {
        await tx.boxer.update({
          where: { id: request.boxerId },
          data: {
            name: request.name,
            dob: request.dob,
            weight: request.weight,
            ageGroup: request.ageGroup,
          },
        });

        await tx.certificate.updateMany({
          where: {
            OR: [
              { boxerId: request.boxerId },
              { userId: request.boxer.userId },
            ],
          },
          data: { memberName: request.name },
        });
      }

      await tx.notification.create({
        data: {
          userId: request.boxer.userId,
          title: action === "APPROVE" ? "Profile Change Approved" : "Profile Change Rejected",
          message:
            action === "APPROVE"
              ? "Your profile change request has been approved."
              : `Your profile change request was rejected: ${rejectionReason}`,
        },
      });

      return { id: request.id, status: action === "APPROVE" ? "APPROVED" : "REJECTED" };
    });

    return NextResponse.json({ success: true, request: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "PROFILE_CHANGE_ALREADY_REVIEWED") {
      return NextResponse.json(
        { error: "This profile change request has already been reviewed." },
        { status: 409 }
      );
    }

    console.error("Profile change review API error:", error);
    return NextResponse.json(
      { error: "Unable to review the profile change request." },
      { status: 500 }
    );
  }
}
