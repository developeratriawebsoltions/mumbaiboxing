import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const academies = await prisma.academy.findMany({
      where: { user: { registrationStatus: "ACTIVE" } },
      select: { id: true, name: true, address: true, phone: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(academies, {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    });
  } catch (error) {
    console.error("Public academies API error:", error);
    return NextResponse.json(
      { error: "Registered academies are temporarily unavailable." },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
      }
    );
  }
}
