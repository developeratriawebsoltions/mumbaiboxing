import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { verifyToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

const editableFields = {
  coach: ["name", "phone"],
  academy: ["name", "address", "phone"],
  referee_judge: [
    "name",
    "phone",
    "dob",
    "gender",
    "designation",
    "officiatingLevel",
    "qualification",
    "officiatingExperience",
    "federationAffiliation",
    "tournamentsOfficiated",
    "achievements",
    "address",
  ],
} as const;

type EditableRole = keyof typeof editableFields;
type ProfileChanges = Record<string, string | null>;

async function getPayload(req: NextRequest) {
  return verifyToken(req.cookies.get("mba_token")?.value ?? "");
}

function isEditableRole(role: string): role is EditableRole {
  return Object.prototype.hasOwnProperty.call(editableFields, role);
}

function normalizeChanges(role: EditableRole, input: unknown): ProfileChanges | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;

  const source = input as Record<string, unknown>;
  const changes: ProfileChanges = {};

  for (const field of editableFields[role]) {
    const rawValue = source[field];
    if (rawValue === null || rawValue === undefined || rawValue === "") {
      changes[field] = null;
      continue;
    }

    if (typeof rawValue !== "string") return null;
    const value = rawValue.trim();
    if (value.length > 191) return null;

    if (field === "dob") {
      const date = new Date(`${value}T00:00:00.000Z`);
      if (Number.isNaN(date.getTime())) return null;
      changes[field] = date.toISOString().slice(0, 10);
    } else {
      changes[field] = value || null;
    }
  }

  if (!changes.name) return null;
  return changes;
}

async function updateFirstProfile(
  tx: Prisma.TransactionClient,
  role: EditableRole,
  userId: number,
  changes: ProfileChanges,
) {
  if (role === "coach") {
    return tx.coach.updateMany({
      where: { userId, profileEditCount: 0 },
      data: {
        name: changes.name!,
        phone: changes.phone,
        profileEditCount: { increment: 1 },
      },
    });
  }

  if (role === "academy") {
    return tx.academy.updateMany({
      where: { userId, profileEditCount: 0 },
      data: {
        name: changes.name!,
        address: changes.address,
        phone: changes.phone,
        profileEditCount: { increment: 1 },
      },
    });
  }

  return tx.referee_judge.updateMany({
    where: { userId, profileEditCount: 0 },
    data: {
      name: changes.name!,
      phone: changes.phone,
      dob: changes.dob ? new Date(`${changes.dob}T00:00:00.000Z`) : null,
      gender: changes.gender,
      designation: changes.designation,
      officiatingLevel: changes.officiatingLevel,
      qualification: changes.qualification,
      officiatingExperience: changes.officiatingExperience,
      federationAffiliation: changes.federationAffiliation,
      tournamentsOfficiated: changes.tournamentsOfficiated,
      achievements: changes.achievements,
      address: changes.address,
      profileEditCount: { increment: 1 },
    },
  });
}

export async function GET(req: NextRequest) {
  try {
    const payload = await getPayload(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const role = String(payload.role);
    if (!isEditableRole(role)) {
      return NextResponse.json({ error: "Member access required." }, { status: 403 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        role: true,
        coach: { select: { id: true, profileEditCount: true } },
        academy: { select: { id: true, profileEditCount: true } },
        refereeJudge: { select: { id: true, profileEditCount: true } },
      },
    });
    if (!user || user.role !== role || !user[role === "referee_judge" ? "refereeJudge" : role]) {
      return NextResponse.json({ error: "Member profile not found." }, { status: 404 });
    }

    const profileEditCount =
      role === "coach"
        ? user.coach!.profileEditCount
        : role === "academy"
          ? user.academy!.profileEditCount
          : user.refereeJudge!.profileEditCount;
    const pendingProfileChange =
      await prisma.member_profile_change_request.findFirst({
        where: { userId: payload.id, status: "PENDING" },
        select: { id: true, requestedData: true, requestedAt: true },
      });

    return NextResponse.json({ profileEditCount, pendingProfileChange });
  } catch (error) {
    console.error("Member profile change status load failed:", error);
    return NextResponse.json(
      { error: "Unable to load profile change status." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await getPayload(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const role = String(payload.role);
    if (!isEditableRole(role)) {
      return NextResponse.json({ error: "Member access required." }, { status: 403 });
    }

    const body = await req.json();
    const changes = normalizeChanges(role, body?.profile);
    if (!changes) {
      return NextResponse.json(
        { error: "Please provide a valid profile with a full name." },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        role: true,
        coach: { select: { id: true, profileEditCount: true } },
        academy: { select: { id: true, profileEditCount: true } },
        refereeJudge: { select: { id: true, profileEditCount: true } },
      },
    });
    if (!user || user.role !== role) {
      return NextResponse.json({ error: "Member profile not found." }, { status: 404 });
    }

    const profileEditCount =
      role === "coach"
        ? user.coach?.profileEditCount
        : role === "academy"
          ? user.academy?.profileEditCount
          : user.refereeJudge?.profileEditCount;
    if (profileEditCount === undefined) {
      return NextResponse.json({ error: "Member profile not found." }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (profileEditCount === 0) {
        const firstEdit = await updateFirstProfile(tx, role, user.id, changes);
        if (firstEdit.count === 1) {
          const certificateWhere =
            role === "coach"
              ? { OR: [{ userId: user.id }, { coachId: user.coach!.id }] }
              : role === "referee_judge"
                ? { OR: [{ userId: user.id }, { refereeJudgeId: user.refereeJudge!.id }] }
                : { userId: user.id };
          await tx.certificate.updateMany({
            where: certificateWhere,
            data: { memberName: changes.name },
          });
          return { pendingApproval: false };
        }
      }

      const pending = await tx.member_profile_change_request.findFirst({
        where: { userId: user.id, status: "PENDING" },
        select: { id: true },
      });
      if (pending) throw new Error("PROFILE_CHANGE_PENDING");

      const request = await tx.member_profile_change_request.create({
        data: {
          userId: user.id,
          pendingUserId: user.id,
          role,
          requestedData: changes,
        },
        select: { id: true, requestedAt: true },
      });
      return { pendingApproval: true, request };
    }, { maxWait: 10_000, timeout: 15_000 });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "PROFILE_CHANGE_PENDING") {
      return NextResponse.json(
        { error: "A profile change is already awaiting admin approval." },
        { status: 409 },
      );
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A profile change is already awaiting admin approval." },
        { status: 409 },
      );
    }

    console.error("Member profile change submission failed:", error);
    return NextResponse.json(
      { error: "Unable to save the profile change." },
      { status: 500 },
    );
  }
}
