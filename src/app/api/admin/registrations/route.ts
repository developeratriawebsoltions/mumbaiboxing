import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("mba_token")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (payload.role !== "admin" && payload.role !== "superadmin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const registrations = await prisma.user.findMany({
      where: {
        role: {
          in: ["boxer", "coach", "academy", "referee_judge"],
        },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        role: true,
        registrationStatus: true,
        membershipId: true,
        membershipExpiry: true,
        createdAt: true,
      },
    });

    return NextResponse.json(registrations);
  } catch (error) {
    console.error("GET /api/admin/registrations error:", error);
    return NextResponse.json(
      { error: "Unable to load registrations." },
      { status: 500 }
    );
  }
}
