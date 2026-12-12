import { Prisma } from "@prisma/client";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createTransport } from "nodemailer";
import { jsPDF } from "jspdf";
import { prisma } from "@/lib/prisma";

export type MembershipCertificateRole =
  | "boxer"
  | "coach"
  | "academy"
  | "referee_judge";

export async function ensureActiveMemberCertificate(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      role: true,
      registrationStatus: true,
      membershipId: true,
      membershipValidFrom: true,
      membershipExpiry: true,
      membershipActivatedAt: true,
      createdAt: true,
      boxer: { select: { id: true, name: true } },
      coach: { select: { id: true, name: true } },
      academy: { select: { id: true, name: true } },
      refereeJudge: { select: { id: true, name: true } },
    },
  });

  if (
    !user ||
    user.registrationStatus !== "ACTIVE" ||
    !user.membershipId ||
    !user.membershipExpiry
  ) {
    return null;
  }

  const role = user.role.toLowerCase();
  if (
    role !== "boxer" &&
    role !== "coach" &&
    role !== "academy" &&
    role !== "referee_judge"
  ) {
    return null;
  }

  const memberName =
    user.boxer?.name ||
    user.coach?.name ||
    user.academy?.name ||
    user.refereeJudge?.name ||
    user.email;

  const certificate = await prisma.$transaction((tx) =>
    issueMembershipCertificate(tx, {
      userId: user.id,
      boxerId: user.boxer?.id,
      coachId: user.coach?.id,
      refereeJudgeId: user.refereeJudge?.id,
      membershipId: user.membershipId!,
      memberName,
      role,
      issuedAt:
        user.membershipActivatedAt ||
        user.membershipValidFrom ||
        user.createdAt,
      membershipExpiresAt: user.membershipExpiry!,
    })
  );

  // Fire-and-forget — do not block dashboard load on email
  sendMembershipCertificateEmailOnce(
    certificate.id,
    user.email,
    certificate
  ).catch(() => {});

  return certificate;
}

type CertificateRecord = {
  id: number;
  type: string;
  event: string;
  issuedAt: Date;
  qrStatus: string;
  membershipId: string | null;
  memberName: string | null;
  membershipRole: string | null;
  membershipExpiresAt: Date | null;
};

type CertificateEmailFailureKind =
  | "configuration"
  | "authentication"
  | "delivery";

export class CertificateEmailError extends Error {
  constructor(readonly kind: CertificateEmailFailureKind) {
    super(getCertificateEmailFailureMessage(kind));
    this.name = "CertificateEmailError";
  }
}

export function getCertificateEmailFailureMessage(
  kind: CertificateEmailFailureKind
) {
  if (kind === "configuration") {
    return "Certificate email is not configured. Please contact the association; you can still download the certificate from your dashboard.";
  }

  if (kind === "authentication") {
    return "We couldn't email your certificate right now. Your certificate is ready to download from your dashboard. Please try emailing it again later.";
  }

  return "We couldn't email your certificate right now. Your certificate is ready to download from your dashboard. Please try again later.";
}

export async function sendMembershipCertificateEmailOnce(
  certificateId: number,
  email: string,
  certificate: CertificateRecord
) {
  const claim = await prisma.certificate.updateMany({
    where: {
      id: certificateId,
      membershipEmailAttemptedAt: null,
      membershipEmailSentAt: null,
    },
    data: {
      membershipEmailAttemptedAt: new Date(),
    },
  });

  if (claim.count === 0) {
    const deliveryStatus = await prisma.certificate.findUnique({
      where: { id: certificateId },
      select: {
        membershipEmailAttemptedAt: true,
        membershipEmailSentAt: true,
      },
    });
    if (deliveryStatus?.membershipEmailSentAt) {
      return { sent: true, error: null };
    }
    return {
      sent: false,
      error: deliveryStatus?.membershipEmailAttemptedAt
        ? getCertificateEmailFailureMessage("delivery")
        : null,
    };
  }

  try {
    await emailMembershipCertificate(email, certificate);
    await prisma.certificate.update({
      where: { id: certificateId },
      data: { membershipEmailSentAt: new Date() },
    });
    return { sent: true, error: null };
  } catch (error) {
    if (error instanceof CertificateEmailError) {
      return {
        sent: false,
        error: getCertificateEmailFailureMessage(error.kind),
      };
    }

    console.error("Automatic membership certificate email failed.", {
      certificateId,
      error,
    });
    return {
      sent: false,
      error: getCertificateEmailFailureMessage("delivery"),
    };
  }
}

export async function issueMembershipCertificate(
  tx: Prisma.TransactionClient,
  input: {
    userId: number;
    boxerId?: number | null;
    coachId?: number | null;
    refereeJudgeId?: number | null;
    membershipId: string;
    memberName: string;
    role: MembershipCertificateRole;
    issuedAt: Date;
    membershipExpiresAt: Date;
  }
) {
  const { membershipId } = input;
  return tx.certificate.upsert({
    where: { membershipId },
    update: {},
    create: {
      userId: input.userId,
      boxerId: input.boxerId ?? null,
      coachId: input.coachId ?? null,
      refereeJudgeId: input.refereeJudgeId ?? null,
      membershipId,
      memberName: input.memberName,
      membershipRole: input.role,
      membershipExpiresAt: input.membershipExpiresAt,
      type: "Membership Certificate",
      event: `North Bombay District Amateur Boxing Association (NBDABA) Membership ${input.issuedAt.getFullYear()}-${input.membershipExpiresAt.getFullYear()}`,
      issuedAt: input.issuedAt,
      qrStatus: "verified",
    },
    select: {
      id: true,
      type: true,
      event: true,
      issuedAt: true,
      qrStatus: true,
      membershipId: true,
      memberName: true,
      membershipRole: true,
      membershipExpiresAt: true,
    },
  });
}

export function createCertificatePdf(certificate: CertificateRecord) {
  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const center = width / 2;
  const isMembershipCertificate =
    Boolean(certificate.membershipId) ||
    certificate.type.toLowerCase().includes("membership");
  const dateLabel = (value: Date | null) =>
    value
      ? new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(value)
      : "—";
  const membershipRoleLabel = (role: string | null) => {
    if (!role) return "member";
    if (role === "academy") return "academy";
    if (role === "referee_judge") return "referee / judge";
    return role.replace("_", " ");
  };

  pdf.setFillColor(250, 250, 248);
  pdf.rect(0, 0, width, height, "F");
  const logo = readFileSync(
    join(process.cwd(), "public", "logo", "Favicon", "android-chrome-512x512.png")
  );
  const stamp = readFileSync(
    join(process.cwd(), "public", "certificates", "association-stamp.png")
  );
  const signature = readFileSync(
    join(process.cwd(), "public", "certificates", "association-signature.png")
  );

  pdf.setFillColor(5, 23, 52);
  pdf.triangle(0, 0, 130, 0, 0, 95, "F");
  pdf.triangle(width, height, width - 130, height, width, height - 95, "F");
  pdf.setFillColor(190, 18, 38);
  pdf.triangle(0, 13, 108, 0, 0, 75, "F");
  pdf.triangle(width, height - 13, width - 108, height, width, height - 75, "F");
  pdf.setFillColor(238, 174, 36);
  pdf.triangle(0, 6, 72, 0, 0, 50, "F");
  pdf.triangle(width, height - 6, width - 72, height, width, height - 50, "F");

  pdf.setDrawColor(238, 174, 36);
  pdf.setLineWidth(4);
  pdf.roundedRect(10, 10, width - 20, height - 20, 17, 17, "S");
  pdf.setDrawColor(8, 30, 66);
  pdf.setLineWidth(1.2);
  pdf.roundedRect(19, 19, width - 38, height - 38, 13, 13, "S");
  pdf.setDrawColor(224, 169, 48);
  pdf.setLineWidth(0.7);
  pdf.roundedRect(24, 24, width - 48, height - 48, 11, 11, "S");

  pdf.setGState(pdf.GState({ opacity: 0.045 }));
  pdf.addImage(logo, "PNG", center - 205, 157, 410, 410);
  pdf.setGState(pdf.GState({ opacity: 1 }));

  pdf.setDrawColor(231, 173, 43);
  pdf.setFillColor(231, 173, 43);
  pdf.setLineWidth(1.5);
  for (const direction of [-1, 1]) {
    const startX = center + direction * 45;
    const endX = center + direction * 91;
    pdf.line(startX, 107, endX, 42);
    for (let index = 0; index < 5; index += 1) {
      const progress = (index + 1) / 6;
      const x = startX + (endX - startX) * progress;
      const y = 107 - 65 * progress;
      pdf.ellipse(x - direction * 4, y - 2, 2, 5, "F");
      pdf.ellipse(x + direction * 4, y + 2, 2, 5, "F");
    }
  }
  pdf.addImage(logo, "PNG", center - 39, 28, 78, 78);

  pdf.setTextColor(185, 28, 28);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text(
    "NORTH BOMBAY DISTRICT AMATEUR BOXING ASSOCIATION",
    center,
    128,
    { align: "center", maxWidth: width - 100 }
  );
  pdf.setTextColor(8, 30, 66);
  pdf.setFontSize(12);
  pdf.text(
    "Affiliated to Maharashtra Boxing Association Section 8 Company",
    center,
    148,
    { align: "center", maxWidth: width - 120 }
  );
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "bold");
  pdf.text(
    "Registration Nos.: F-45151 (Mumbai) | MH/MUM/1736/2005/G.B.B.S.D",
    center,
    165,
    { align: "center", maxWidth: width - 120 }
  );
  pdf.setFont("helvetica", "normal");
  pdf.text(
    "Registered under The Bombay Public Trusts Act, 1950",
    center,
    180,
    { align: "center" }
  );

  pdf.setDrawColor(231, 173, 43);
  pdf.setLineWidth(1);
  pdf.line(center - 195, 197, center - 19, 197);
  pdf.line(center + 19, 197, center + 195, 197);
  for (const offset of [-11, 0, 11]) {
    pdf.setFillColor(231, 173, 43);
    pdf.triangle(
      center + offset - 4,
      192,
      center + offset + 4,
      192,
      center + offset,
      201,
      "F"
    );
  }

  pdf.setTextColor(15, 23, 42);
  pdf.setFontSize(34);
  pdf.text(
    isMembershipCertificate
      ? "MEMBERSHIP CERTIFICATE"
      : certificate.type.toUpperCase(),
    center,
    228,
    { align: "center", maxWidth: width - 110 }
  );

  pdf.setTextColor(71, 85, 105);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(14);
  pdf.text("This certifies that", center, 256, { align: "center" });

  pdf.setTextColor(30, 41, 59);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(30);
  pdf.text(certificate.memberName || "Member", center, 297, {
    align: "center",
    maxWidth: width - 150,
  });

  pdf.setDrawColor(220, 38, 38);
  pdf.setLineWidth(1.5);
  pdf.line(center - 170, 313, center + 170, 313);

  pdf.setTextColor(71, 85, 105);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(13);
  pdf.text(
    isMembershipCertificate
      ? `is registered as ${certificate.membershipRole === "academy" ? "an" : "a"} ${membershipRoleLabel(certificate.membershipRole)} of the North Bombay District Amateur Boxing Association (NBDABA).`
      : `has been awarded this certificate for ${certificate.event || certificate.type}.`,
    center,
    343,
    { align: "center", maxWidth: width - 100 }
  );

  const membershipLabel = isMembershipCertificate
    ? `Membership ID: ${certificate.membershipId || "—"}`
    : certificate.event || certificate.type;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  const pillWidth = Math.min(
    width - 160,
    Math.max(260, pdf.getTextWidth(membershipLabel) + 32)
  );
  pdf.setFillColor(5, 23, 52);
  pdf.setDrawColor(231, 173, 43);
  pdf.setLineWidth(1.8);
  pdf.roundedRect(center - pillWidth / 2, 361, pillWidth, 32, 16, 16, "FD");
  pdf.setTextColor(255, 255, 255);
  pdf.text(membershipLabel, center, 382, {
    align: "center",
    maxWidth: pillWidth - 24,
  });

  if (isMembershipCertificate) {
    pdf.setDrawColor(185, 18, 38);
    pdf.setLineWidth(1.4);
    pdf.rect(center - 210, 409, 13, 13, "S");
    pdf.line(center - 207, 406, center - 207, 411);
    pdf.line(center - 200, 406, center - 200, 411);
    pdf.line(center - 210, 414, center - 197, 414);
    pdf.setTextColor(15, 23, 42);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.text(
      `Membership validity: ${dateLabel(certificate.issuedAt)} - ${dateLabel(certificate.membershipExpiresAt)}`,
      center,
      420,
      { align: "center", maxWidth: width - 220 }
    );
  }

  pdf.setTextColor(51, 65, 85);
  pdf.setFontSize(11);
  if (isMembershipCertificate) {
    pdf.setFont("helvetica", "normal");
    pdf.text(`Issued ${dateLabel(certificate.issuedAt)}`, center, 441, {
      align: "center",
    });
  } else {
    pdf.text(`Issued ${dateLabel(certificate.issuedAt)}`, center, 420, {
      align: "center",
    });
  }

  pdf.addImage(signature, "PNG", 62, height - 164, 205, 68);
  pdf.setDrawColor(8, 30, 66);
  pdf.setLineWidth(0.8);
  pdf.line(54, height - 94, 270, height - 94);
  pdf.setTextColor(8, 30, 66);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("Subodh Raorane", 162, height - 75, {
    align: "center",
  });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.text("Authorized Honorary Secretary", 162, height - 58, {
    align: "center",
  });
  pdf.text("Authorized Association Representative", 162, height - 43, {
    align: "center",
  });

  const stampSize = 116;
  const stampX = width - stampSize - 114;
  const stampY = height - 194;
  pdf.addImage(stamp, "PNG", stampX, stampY, stampSize, stampSize);
  pdf.setDrawColor(8, 30, 66);
  pdf.line(stampX - 7, height - 75, width - 37, height - 75);
  pdf.setTextColor(185, 18, 38);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9);
  pdf.text(
    ["NORTH BOMBAY DISTRICT", "AMATEUR BOXING ASSOCIATION"],
    stampX + stampSize / 2,
    height - 57,
    { align: "center" }
  );

  pdf.setTextColor(30, 41, 59);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
  pdf.text(
    `Certificate No. MBA-CERT-${String(certificate.id).padStart(6, "0")}`,
    center,
    height - 45,
    { align: "center" }
  );

  return Buffer.from(pdf.output("arraybuffer"));
}

export async function emailMembershipCertificate(
  email: string,
  certificate: CertificateRecord
) {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const configuredPass = process.env.SMTP_PASS?.trim();
  const from =
    process.env.SMTP_FROM?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    user;

  if (!host || !user || !configuredPass || !from) {
    throw new CertificateEmailError("configuration");
  }

  const normalizedHost = host.toLowerCase();
  const pass =
    normalizedHost === "smtp.gmail.com" ||
    normalizedHost === "smtp.googlemail.com"
      ? configuredPass.replace(/\s/g, "")
      : configuredPass;

  const pdf = createCertificatePdf(certificate);
  const transporter = createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: "Your North Bombay District Amateur Boxing Association (NBDABA) membership certificate",
      text: `Hello ${certificate.memberName || "Member"},\n\nYour North Bombay District Amateur Boxing Association (NBDABA) membership certificate is attached. You can also download it from your member dashboard.\n\nMembership ID: ${certificate.membershipId || "—"}\nValid until: ${certificate.membershipExpiresAt?.toLocaleDateString("en-IN") || "—"}\n`,
      html: `
        <div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.6">
          <h2 style="color:#b91c1c">North Bombay District Amateur Boxing Association (NBDABA)</h2>
          <p>Hello ${escapeHtml(certificate.memberName || "Member")},</p>
          <p>Your membership is active. Your official membership certificate is attached as a PDF.</p>
          <p><strong>Membership ID:</strong> ${escapeHtml(certificate.membershipId || "—")}<br />
          <strong>Valid until:</strong> ${escapeHtml(certificate.membershipExpiresAt?.toLocaleDateString("en-IN") || "—")}</p>
          <p>You can download it again anytime from your member dashboard.</p>
        </div>
      `,
      attachments: [
        {
          filename: `MBA-CERT-${String(certificate.id).padStart(6, "0")}.pdf`,
          content: pdf,
          contentType: "application/pdf",
        },
      ],
    });
  } catch (error) {
    const smtpError =
      typeof error === "object" && error !== null
        ? (error as {
            code?: unknown;
            responseCode?: unknown;
            command?: unknown;
          })
        : {};
    const authenticationFailed =
      smtpError.code === "EAUTH" || smtpError.responseCode === 535;

    console.error("Membership certificate SMTP delivery failed.", {
      code:
        typeof smtpError.code === "string"
          ? smtpError.code
          : undefined,
      responseCode:
        typeof smtpError.responseCode === "number"
          ? smtpError.responseCode
          : undefined,
      command:
        typeof smtpError.command === "string"
          ? smtpError.command
          : undefined,
    });

    throw new CertificateEmailError(
      authenticationFailed ? "authentication" : "delivery"
    );
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}
