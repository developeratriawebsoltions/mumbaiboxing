import { NextRequest, NextResponse } from "next/server";
import { createTransport } from "nodemailer";
import { randomInt } from "crypto";
import { setOtp } from "@/lib/otpStore";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email =
      typeof body?.email === "string" ? body.email.trim() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "A valid email is required" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase();
    const isPasswordReset = body?.purpose === "password-reset";

    if (!isPasswordReset) {
      const existingUser = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });

      if (existingUser) {
        return NextResponse.json(
          {
            error:
              "Email already used. Please sign in or use a different email address.",
          },
          { status: 409 }
        );
      }
    }

    const otp = `${randomInt(100000, 1000000)}`;

    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER?.trim();
    const configuredPass = process.env.SMTP_PASS?.trim();

    const from =
      process.env.SMTP_FROM?.trim() ||
      process.env.EMAIL_FROM?.trim() ||
      user;

    if (!host || !user || !configuredPass || !from) {
      if (process.env.NODE_ENV !== "development") {
        console.error("OTP email is not configured: SMTP settings are incomplete.");
        return NextResponse.json(
          { error: "Email delivery is not configured. Please contact support." },
          { status: 500 }
        );
      }

      setOtp(normalizedEmail, otp);
      console.info(`[OTP DEV] ${normalizedEmail}: ${otp}`);
      return NextResponse.json({
        success: true,
        message: "OTP generated for local testing.",
        devOtp: otp,
      });
    }

    const normalizedHost = host.toLowerCase();
    const pass =
      normalizedHost === "smtp.gmail.com" ||
      normalizedHost === "smtp.googlemail.com"
        ? configuredPass.replace(/\s/g, "")
        : configuredPass;

    try {
      const transporter = createTransport({
        host,
        port,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user,
          pass,
        },
      });

      await transporter.sendMail({
        from,
        to: normalizedEmail,
        subject: isPasswordReset
          ? "Reset your North Bombay District Amateur Boxing Association (NBDABA) password"
          : "Your North Bombay District Amateur Boxing Association (NBDABA) OTP",
        text: `Your ${isPasswordReset ? "password reset" : "registration"} OTP is ${otp}. It expires in 5 minutes.`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>North Bombay District Amateur Boxing Association (NBDABA)</h2>
            <p>Your ${isPasswordReset ? "password reset" : "registration"} OTP is:</p>
            <h1 style="letter-spacing: 6px;">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>If you did not request this OTP, please ignore this email.</p>
          </div>
        `,
      });

      setOtp(normalizedEmail, otp);

      return NextResponse.json({
        success: true,
        message: "OTP sent successfully.",
      });
    } catch (smtpError) {
      console.error("SMTP OTP send failed:", smtpError);

      return NextResponse.json(
        { error: "Email delivery failed. Please try again or contact support." },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("OTP send failed:", error);

    return NextResponse.json(
      { error: "Unable to send OTP right now." },
      { status: 500 }
    );
  }
}