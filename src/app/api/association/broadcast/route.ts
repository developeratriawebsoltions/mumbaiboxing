import { createTransport } from "nodemailer";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

const audienceRoles = ["boxer", "coach", "referee_judge", "academy"] as const;
type AudienceRole = (typeof audienceRoles)[number];

const BCC_BATCH_SIZE = 50;

function isAudienceRole(value: unknown): value is AudienceRole {
  return (
    typeof value === "string" &&
    audienceRoles.some((role) => role === value)
  );
}

async function hasBroadcastAccess(req: NextRequest) {
  const token = req.cookies.get("mba_token")?.value;
  const payload = token ? await verifyToken(token) : null;
  return ["association", "admin", "superadmin"].includes(payload?.role ?? "");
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

function isSmtpAuthenticationError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "EAUTH"
  );
}

function isSmtpSocketError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ESOCKET"
  );
}

export async function GET(req: NextRequest) {
  if (!(await hasBroadcastAccess(req))) {
    return NextResponse.json({ error: "Association or administrator access required." }, { status: 403 });
  }

  try {
    const [boxers, coaches, refereesJudges, academies] = await Promise.all(
      audienceRoles.map((role) =>
        prisma.user.count({
          where: { role, registrationStatus: "ACTIVE" },
        })
      )
    );

    return NextResponse.json({
      success: true,
      counts: {
        boxer: boxers,
        coach: coaches,
        referee_judge: refereesJudges,
        academy: academies,
      },
    });
  } catch (error) {
    console.error("Association broadcast audience count failed:", error);
    return NextResponse.json(
      { error: "Unable to load active member counts." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await hasBroadcastAccess(req))) {
    return NextResponse.json({ error: "Association or administrator access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const audiences: AudienceRole[] = Array.isArray(body?.audiences)
      ? Array.from(new Set<AudienceRole>(body.audiences.filter(isAudienceRole)))
      : [];

    if (!subject || subject.length > 180 || /[\r\n]/.test(subject)) {
      return NextResponse.json(
        { error: "Enter a subject of 1–180 characters on a single line." },
        { status: 400 }
      );
    }

    if (!message || message.length > 10000) {
      return NextResponse.json(
        { error: "Enter a message of 1–10,000 characters." },
        { status: 400 }
      );
    }

    if (audiences.length === 0) {
      return NextResponse.json(
        { error: "Select at least one recipient group." },
        { status: 400 }
      );
    }

    const recipients = await prisma.user.findMany({
      where: {
        role: { in: audiences },
        registrationStatus: "ACTIVE",
      },
      select: { email: true },
      orderBy: { email: "asc" },
    });
    const emails = [...new Set(recipients.map(({ email }) => email.trim()).filter(Boolean))];

    if (emails.length === 0) {
      return NextResponse.json(
        { error: "There are no active members in the selected groups." },
        { status: 409 }
      );
    }

    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER?.trim();
    const configuredPass = process.env.SMTP_PASS?.trim();
    const from = process.env.SMTP_FROM?.trim() || process.env.EMAIL_FROM?.trim() || user;

    if (!host || !user || !configuredPass || !from) {
      return NextResponse.json(
        { error: "Email delivery is not configured." },
        { status: 503 }
      );
    }

    const normalizedHost = host.toLowerCase();
    const pass =
      normalizedHost === "smtp.gmail.com" ||
      normalizedHost === "smtp.googlemail.com"
        ? configuredPass.replace(/\s/g, "")
        : configuredPass;

    // Some hosting environments (cPanel/shared hosts) don't have public CA
    // roots in the Node.js certificate store, causing ESOCKET on STARTTLS.
    // Setting this before createTransport covers both the connection and the
    // STARTTLS upgrade, which tls.rejectUnauthorized alone does not.
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

    const transporter = createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
      tls: { rejectUnauthorized: false },
    });
    const htmlMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");
    let sentCount = 0;

    for (let index = 0; index < emails.length; index += BCC_BATCH_SIZE) {
      const batch = emails.slice(index, index + BCC_BATCH_SIZE);
      try {
        await transporter.sendMail({
          from,
          to: from,
          bcc: batch,
          subject,
          text: message,
          html: `<div style="font-family:Arial,sans-serif;line-height:1.6;white-space:normal">${htmlMessage}</div>`,
        });
        sentCount += batch.length;
      } catch (error) {
        const authenticationFailed = isSmtpAuthenticationError(error);
        const socketFailed = isSmtpSocketError(error);
        console.error(
          "Association broadcast email batch failed:",
          authenticationFailed ? "SMTP authentication rejected (EAUTH)." : error
        );
        return NextResponse.json(
          {
            error: authenticationFailed
              ? "Gmail rejected SMTP login. Verify SMTP_USER and use a valid Google App Password in SMTP_PASS, then restart the server."
              : socketFailed
                ? "Could not connect to the mail server. Check SMTP_HOST and SMTP_PORT, then restart the server."
                : "Broadcast delivery stopped after a partial send.",
            sentCount,
            remainingCount: emails.length - sentCount,
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      sentCount,
      message: `Broadcast sent to ${sentCount} active members.`,
    });
  } catch (error) {
    console.error("Association broadcast failed:", error);
    return NextResponse.json(
      { error: "Unable to send the broadcast email." },
      { status: 500 }
    );
  }
}
