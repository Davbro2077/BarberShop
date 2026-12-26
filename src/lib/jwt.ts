import { SignJWT, jwtVerify } from "jose";

export type UserRole = "ADMIN" | "BARBER";

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  barberId: string | null;
  barberSlug: string | null;
  name: string;
}

export const SESSION_COOKIE_NAME = "bs_session";

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "dev-only-noir-blade-jwt-secret-change-in-production-64chars";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: SessionPayload,
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "ADMIN" && payload.role !== "BARBER")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      barberId: typeof payload.barberId === "string" ? payload.barberId : null,
      barberSlug:
        typeof payload.barberSlug === "string" ? payload.barberSlug : null,
      name: typeof payload.name === "string" ? payload.name : payload.email,
    };
  } catch {
    return null;
  }
}
