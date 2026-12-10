import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";
import { isMedicalDocumentLabel } from "@/lib/medical-documents";

async function getAuthenticatedUser(req: NextRequest) {
  const token = req.cookies.get("mba_token")?.value;

  if (!token) return null;

  const payload = await verifyToken(token);

  return payload;
}

/*
|--------------------------------------------------------------------------
| GET /api/boxer
|--------------------------------------------------------------------------
| Returns the logged-in boxer's complete read-only dashboard data.
*/
export async function GET(req: NextRequest) {
  try {
    const payload = await getAuthenticatedUser(req);

    if (!payload) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    /*
     * Find the boxer and all dashboard-related data.
     */
    const boxer = await prisma.boxer.findUnique({
      where: {
        userId: payload.id,
      },

      include: {
        /*
         * Documents
         */
        user: {
          include: {
            document: {
              select: {
                id: true,
                label: true,
                filePath: true,
                fileType: true,
                status: true,
                rejectionReason: true,
                issueDate: true,
                createdAt: true,
              },

              orderBy: {
                createdAt: "desc",
              },
            },
          },
        },

        /*
         * Academy
         */
        academy: {
          select: {
            name: true,
          },
        },

        /*
         * Medical
         */
        medical: {
          select: {
            id: true,
            fitnessStatus: true,
            expiryDate: true,
            injury: true,
            eligible: true,
            updatedAt: true,
            createdAt: true,
          },
        },

        /*
         * Certificates
         */
        certificate: {
          orderBy: {
            issuedAt: "desc",
          },

          select: {
            id: true,
            type: true,
            event: true,
            issuedAt: true,
            qrStatus: true,
          },
        },

        /*
         * Tournament Entries
         */
        tournamententry: {
          orderBy: {
            createdAt: "desc",
          },

          select: {
            id: true,
            createdAt: true,

            tournament: {
              select: {
                id: true,
                name: true,
                location: true,
                startDate: true,
                endDate: true,
                weightClass: true,
                status: true,
              },
            },
          },
        },

        /*
         * Cash-pending registrations (payment submitted, not yet approved)
         */
        payment: {
          where: {
            method: "Cash",
            status: "Pending",
          },
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            createdAt: true,
            tournament: {
              select: {
                id: true,
                name: true,
                location: true,
                startDate: true,
                endDate: true,
                weightClass: true,
                status: true,
              },
            },
          },
        },
      },
    });

    if (!boxer) {
      return NextResponse.json(
        { error: "Boxer not found" },
        { status: 404 }
      );
    }

    const pendingProfileChange = await prisma.boxer_profile_change_request.findFirst({
      where: { boxerId: boxer.id, status: "PENDING" },
      select: {
        id: true,
        name: true,
        dob: true,
        weight: true,
        ageGroup: true,
        requestedAt: true,
      },
    });

    /*
     * Get account + membership information.
     */
    const user = await prisma.user.findUnique({
      where: {
        id: payload.id,
      },

      select: {
        id: true,
        email: true,
        createdAt: true,
        registrationStatus: true,
        membershipId: true,
        membershipValidFrom: true,
        membershipExpiry: true,
        membershipActivatedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    /*
     * Return clean dashboard response.
     */
    return NextResponse.json({
      /*
       * --------------------------------------------------------
       * Boxer
       * --------------------------------------------------------
       */
      id: boxer.id,
      userId: user.id,
      profileEditCount: boxer.profileEditCount,
      pendingProfileChange,

      name: boxer.name,
      dob: boxer.dob,
      gender: boxer.gender,
      phone: boxer.phone,
      address: boxer.address,
      city: boxer.city,
      state: boxer.state,
      pincode: boxer.pincode,
      photo: boxer.photo,

      /*
       * --------------------------------------------------------
       * Boxing information
       * --------------------------------------------------------
       */
      category: boxer.category,
      weight: boxer.weight,
      weightCategory: boxer.weightCategory,
      ageGroup: boxer.ageGroup,
      rank: boxer.rank,

      /*
       * --------------------------------------------------------
       * Academy
       * --------------------------------------------------------
       */
      academy: boxer.academy,

      /*
       * --------------------------------------------------------
       * Medical
       * --------------------------------------------------------
       */
      medical: boxer.medical,
      medicalDocuments: boxer.user.document.filter((document) =>
        isMedicalDocumentLabel(document.label)
      ),

      /*
       * --------------------------------------------------------
       * Account + Membership
       * --------------------------------------------------------
       */
      user: {
        email: user.email,
        createdAt: user.createdAt,

        registrationStatus:
          user.registrationStatus,

        membershipId:
          user.membershipId,

        membershipValidFrom:
          user.membershipValidFrom,

        membershipExpiry:
          user.membershipExpiry,

        membershipActivatedAt:
          user.membershipActivatedAt,

        /*
         * Prisma relation is "document".
         * Frontend uses "documents".
         */
        documents: boxer.user.document,
      },

      /*
       * --------------------------------------------------------
       * Certificates
       * --------------------------------------------------------
       */
      certificates: boxer.certificate,

      /*
       * --------------------------------------------------------
       * Tournament Entries (confirmed + cash-pending)
       * --------------------------------------------------------
       */
      tournamentEntries: boxer.tournamententry,
      cashPendingEntries: boxer.payment
        .filter((p) => p.tournament !== null)
        .map((p) => ({
          id: p.id,
          createdAt: p.createdAt,
          pending: true,
          tournament: p.tournament,
        })),
    });
  } catch (error) {
    console.error(
      "Boxer dashboard API error:",
      error
    );

    return NextResponse.json(
      {
        error: "Failed to load boxer profile.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const payload = await getAuthenticatedUser(req);

    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const boxer = await prisma.boxer.findUnique({
      where: { userId: payload.id },
      select: { id: true, profileEditCount: true },
    });

    if (!boxer) {
      return NextResponse.json({ error: "Boxer not found" }, { status: 404 });
    }

    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const dob = typeof body?.dob === "string" && body.dob ? body.dob : null;
    const weight = typeof body?.weight === "string" && body.weight.trim()
      ? body.weight.trim()
      : null;
    const ageGroup = typeof body?.ageGroup === "string" && body.ageGroup.trim()
      ? body.ageGroup.trim()
      : null;

    if (!name) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }

    let parsedDob: Date | null = null;
    if (dob) {
      parsedDob = new Date(`${dob}T00:00:00.000Z`);
      if (Number.isNaN(parsedDob.getTime())) {
        return NextResponse.json({ error: "Invalid date of birth." }, { status: 400 });
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      if (boxer.profileEditCount === 0) {
        const firstEdit = await tx.boxer.updateMany({
          where: { id: boxer.id, profileEditCount: 0 },
          data: {
            name,
            dob: parsedDob,
            weight,
            ageGroup,
            profileEditCount: { increment: 1 },
          },
        });

        if (firstEdit.count === 1) {
          await tx.certificate.updateMany({
            where: {
              OR: [{ boxerId: boxer.id }, { userId: payload.id }],
            },
            data: { memberName: name },
          });

          return {
            pendingApproval: false,
            alreadyPending: false,
            profile: { name, dob: parsedDob, weight, ageGroup },
          };
        }
      }

      const existingRequest = await tx.boxer_profile_change_request.findFirst({
        where: { boxerId: boxer.id, status: "PENDING" },
        select: { id: true },
      });

      if (existingRequest) {
        return { pendingApproval: true, alreadyPending: true };
      }

      const request = await tx.boxer_profile_change_request.create({
        data: {
          boxerId: boxer.id,
          pendingBoxerId: boxer.id,
          name,
          dob: parsedDob,
          weight,
          ageGroup,
        },
        select: { id: true, requestedAt: true },
      });

      return {
        pendingApproval: true,
        alreadyPending: false,
        request: { ...request, name, dob: parsedDob, weight, ageGroup },
      };
    });

    if (result.alreadyPending) {
      return NextResponse.json(
        { error: "A profile change request is already awaiting admin approval." },
        { status: 409 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A profile change request is already awaiting admin approval." },
        { status: 409 }
      );
    }

    console.error("Boxer profile update API error:", error);
    return NextResponse.json(
      { error: "Failed to update boxer profile." },
      { status: 500 }
    );
  }
}
