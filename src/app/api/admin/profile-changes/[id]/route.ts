import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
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
    if (body?.requestType === "member") {
      const updated = await prisma.$transaction(async (tx) => {
        const request = await tx.member_profile_change_request.findUnique({
          where: { id: requestId },
          include: {
            user: {
              select: {
                id: true,
                role: true,
                coach: { select: { id: true } },
                refereeJudge: { select: { id: true } },
              },
            },
          },
        });

        if (
          !request ||
          request.status !== "PENDING" ||
          request.pendingUserId !== request.userId ||
          request.user.role !== request.role
        ) {
          throw new Error("PROFILE_CHANGE_ALREADY_REVIEWED");
        }

        const claim = await tx.member_profile_change_request.updateMany({
          where: {
            id: request.id,
            status: "PENDING",
            pendingUserId: request.userId,
          },
          data: {
            status: action === "APPROVE" ? "APPROVED" : "REJECTED",
            pendingUserId: null,
            reviewedAt,
            reviewedBy: Number(payload.id),
            rejectionReason: action === "REJECT" ? rejectionReason : null,
          },
        });
        if (claim.count !== 1) {
          throw new Error("PROFILE_CHANGE_ALREADY_REVIEWED");
        }

        if (action === "APPROVE") {
          if (
            !request.requestedData ||
            typeof request.requestedData !== "object" ||
            Array.isArray(request.requestedData)
          ) {
            throw new Error("PROFILE_CHANGE_DATA_INVALID");
          }
          const changes = request.requestedData as Prisma.JsonObject;
          const name =
            typeof changes.name === "string" ? changes.name.trim() : "";
          if (!name) throw new Error("PROFILE_CHANGE_DATA_INVALID");

          if (request.role === "coach") {
            await tx.coach.update({
              where: { userId: request.userId },
              data: {
                name,
                phone: typeof changes.phone === "string" ? changes.phone : null,
              },
            });
          } else if (request.role === "academy") {
            await tx.academy.update({
              where: { userId: request.userId },
              data: {
                name,
                address: typeof changes.address === "string" ? changes.address : null,
                phone: typeof changes.phone === "string" ? changes.phone : null,
              },
            });
          } else if (request.role === "referee_judge") {
            const dob =
              typeof changes.dob === "string"
                ? new Date(`${changes.dob}T00:00:00.000Z`)
                : null;
            if (dob && Number.isNaN(dob.getTime())) {
              throw new Error("PROFILE_CHANGE_DATA_INVALID");
            }

            await tx.referee_judge.update({
              where: { userId: request.userId },
              data: {
                name,
                phone: typeof changes.phone === "string" ? changes.phone : null,
                dob,
                gender: typeof changes.gender === "string" ? changes.gender : null,
                designation: typeof changes.designation === "string" ? changes.designation : null,
                officiatingLevel:
                  typeof changes.officiatingLevel === "string"
                    ? changes.officiatingLevel
                    : null,
                qualification:
                  typeof changes.qualification === "string"
                    ? changes.qualification
                    : null,
                officiatingExperience:
                  typeof changes.officiatingExperience === "string"
                    ? changes.officiatingExperience
                    : null,
                federationAffiliation:
                  typeof changes.federationAffiliation === "string"
                    ? changes.federationAffiliation
                    : null,
                tournamentsOfficiated:
                  typeof changes.tournamentsOfficiated === "string"
                    ? changes.tournamentsOfficiated
                    : null,
                achievements:
                  typeof changes.achievements === "string"
                    ? changes.achievements
                    : null,
                address: typeof changes.address === "string" ? changes.address : null,
              },
            });
          } else {
            throw new Error("PROFILE_CHANGE_DATA_INVALID");
          }

          await tx.certificate.updateMany({
            where:
              request.role === "coach"
                ? {
                    OR: [
                      { userId: request.userId },
                      { coachId: request.user.coach?.id },
                    ],
                  }
                : request.role === "referee_judge"
                  ? {
                      OR: [
                        { userId: request.userId },
                        { refereeJudgeId: request.user.refereeJudge?.id },
                      ],
                    }
                  : { userId: request.userId },
            data: { memberName: name },
          });
        }

        await tx.notification.create({
          data: {
            userId: request.userId,
            title:
              action === "APPROVE"
                ? "Profile Change Approved"
                : "Profile Change Rejected",
            message:
              action === "APPROVE"
                ? "Your profile change request has been approved."
                : `Your profile change request was rejected: ${rejectionReason}`,
          },
        });

        return { id: request.id, status: action === "APPROVE" ? "APPROVED" : "REJECTED" };
      }, { maxWait: 10_000, timeout: 15_000 });

      return NextResponse.json({ success: true, request: updated });
    }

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
    if (error instanceof Error && error.message === "PROFILE_CHANGE_DATA_INVALID") {
      return NextResponse.json(
        { error: "The submitted profile change is invalid." },
        { status: 400 }
      );
    }

    console.error("Profile change review API error:", error);
    return NextResponse.json(
      { error: "Unable to review the profile change request." },
      { status: 500 }
    );
  }
}
