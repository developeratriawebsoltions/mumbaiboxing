import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  const payload = await verifyToken(req.cookies.get("mba_token")?.value ?? "");
  if (!payload || !["admin", "superadmin"].includes(payload.role)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const requests = await prisma.boxer_profile_change_request.findMany({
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
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Profile change requests API error:", error);
    return NextResponse.json(
      { error: "Unable to load profile change requests." },
      { status: 500 }
    );
  }
}
