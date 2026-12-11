import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  const payload = await verifyToken(req.cookies.get("mba_token")?.value ?? "");
  if (!payload || !["admin", "superadmin"].includes(payload.role)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const [boxerRequests, memberRequests] = await Promise.all([
      prisma.boxer_profile_change_request.findMany({
        where: { status: "PENDING" },
        orderBy: { requestedAt: "asc" },
        include: {
          boxer: {
            select: {
              id: true,
              name: true,
              dob: true,
              weight: true,
              ageGroup: true,
              user: {
                select: {
                  email: true,
                  membershipId: true,
                },
              },
            },
          },
        },
      }),
      prisma.member_profile_change_request.findMany({
        where: { status: "PENDING" },
        orderBy: { requestedAt: "asc" },
        include: {
          user: {
            select: {
              email: true,
              membershipId: true,
              coach: {
                select: { name: true, phone: true },
              },
              academy: {
                select: { name: true, address: true, phone: true },
              },
              refereeJudge: {
                select: {
                  name: true,
                  phone: true,
                  dob: true,
                  gender: true,
                  designation: true,
                  officiatingLevel: true,
                  qualification: true,
                  officiatingExperience: true,
                  federationAffiliation: true,
                  tournamentsOfficiated: true,
                  achievements: true,
                  address: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const normalizedBoxerRequests = boxerRequests.map((request) => ({
      id: request.id,
      requestType: "boxer" as const,
      role: "boxer",
      requestedAt: request.requestedAt,
      member: {
        name: request.boxer.name,
        email: request.boxer.user.email,
        membershipId: request.boxer.user.membershipId,
      },
      currentData: {
        name: request.boxer.name,
        dob: request.boxer.dob?.toISOString() ?? null,
        weight: request.boxer.weight,
        ageGroup: request.boxer.ageGroup,
      },
      requestedData: {
        name: request.name,
        dob: request.dob?.toISOString() ?? null,
        weight: request.weight,
        ageGroup: request.ageGroup,
      },
    }));

    const normalizedMemberRequests = memberRequests.flatMap((request) => {
      const current =
        request.role === "coach"
          ? request.user.coach
          : request.role === "academy"
            ? request.user.academy
            : request.role === "referee_judge"
              ? request.user.refereeJudge
              : null;
      if (!current) return [];

      return [{
        id: request.id,
        requestType: "member" as const,
        role: request.role,
        requestedAt: request.requestedAt,
        member: {
          name: current.name,
          email: request.user.email,
          membershipId: request.user.membershipId,
        },
        currentData: {
          ...current,
          ...(request.role === "referee_judge" && {
            dob: request.user.refereeJudge?.dob?.toISOString() ?? null,
          }),
        },
        requestedData: request.requestedData,
      }];
    });

    const requests = [...normalizedBoxerRequests, ...normalizedMemberRequests]
      .sort((left, right) =>
        new Date(left.requestedAt).getTime() - new Date(right.requestedAt).getTime()
      );

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Profile change requests API error:", error);
    return NextResponse.json(
      { error: "Unable to load profile change requests." },
      { status: 500 }
    );
  }
}
