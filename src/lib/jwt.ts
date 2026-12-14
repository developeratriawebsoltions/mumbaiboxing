import { SignJWT, jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "mba-super-secret-change-in-production"
);

export type JWTPayload = {
  id: number;
  email: string;
  role: string;
};

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

export async function signTournamentHistoryDocumentReference(
  fileUrl: string,
  userId: number
): Promise<string> {
  const parsedUrl = new URL(fileUrl);
  const fileId = parsedUrl.pathname.match(/\/api\/serve\/([^.\/]+)/)?.[1];
  if (
    !["http:", "https:"].includes(parsedUrl.protocol) ||
    !fileId ||
    !/^[A-Za-z0-9_-]{1,120}$/.test(fileId)
  ) {
    throw new Error("Atria returned an invalid tournament document URL.");
  }

  return new SignJWT({ fid: fileId, typ: "thd" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .sign(secret);
}

export async function verifyTournamentHistoryDocumentReference(
  reference: unknown,
  userId: number
): Promise<string | null> {
  if (typeof reference !== "string") {
    return null;
  }

  try {
    const { payload } = await jwtVerify(reference, secret);
    if (
      payload.typ !== "thd" ||
      payload.sub !== String(userId) ||
      typeof payload.fid !== "string" ||
      !/^[A-Za-z0-9_-]{1,120}$/.test(payload.fid)
    ) {
      return null;
    }

    return payload.fid;
  } catch {
    return null;
  }
}
