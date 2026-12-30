import "server-only";

import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth-constants";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export interface AdminSessionUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
  adminEmail: string;
  authSecret: string;
}

export class UnauthorizedError extends Error {
  constructor(message = "Admin authentication required.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

const googleJwks = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs")
);

export function getAppUrl(): string {
  const configured = process.env.APP_URL?.trim();
  if (!configured) return "http://localhost:3000";
  return configured.replace(/\/+$/, "");
}

export function isSecureCookie(): boolean {
  return getAppUrl().startsWith("https://");
}

export function getAdminEmail(): string | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return email || null;
}

export function getGoogleOAuthConfig(): GoogleOAuthConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const adminEmail = getAdminEmail();
  const authSecret = process.env.AUTH_SECRET?.trim();

  if (!clientId || !clientSecret || !adminEmail || !authSecret) {
    return null;
  }

  if (authSecret.length < 32) {
    return null;
  }

  return { clientId, clientSecret, adminEmail, authSecret };
}

export function isAuthConfigured(): boolean {
  return Boolean(getGoogleOAuthConfig());
}

export function generateRandomBase64Url(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function createPkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function safeEqualString(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function sanitizeNextPath(next?: string | null): string {
  if (!next) return "/admin";
  if (
    next.startsWith("/admin") &&
    !next.startsWith("//") &&
    !next.includes("\\")
  ) {
    return next;
  }
  return "/admin";
}

function getSessionSecretKey(): Uint8Array | null {
  const authSecret = process.env.AUTH_SECRET?.trim();
  if (!authSecret || authSecret.length < 32) return null;
  return new TextEncoder().encode(authSecret);
}

export async function verifyGoogleIdToken(
  idToken: string
): Promise<AdminSessionUser | null> {
  const config = getGoogleOAuthConfig();
  if (!config) return null;

  try {
    const { payload } = await jwtVerify(idToken, googleJwks, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: config.clientId,
    });

    if (typeof payload.email !== "string" || payload.email_verified !== true) {
      return null;
    }

    const email = payload.email.trim().toLowerCase();
    if (!safeEqualString(email, config.adminEmail)) {
      return null;
    }

    return {
      sub: typeof payload.sub === "string" ? payload.sub : email,
      email,
      name: typeof payload.name === "string" ? payload.name : "Admin",
      picture: typeof payload.picture === "string" ? payload.picture : undefined,
    };
  } catch {
    return null;
  }
}

export async function createAdminSessionToken(
  user: AdminSessionUser
): Promise<string> {
  const secretKey = getSessionSecretKey();
  if (!secretKey) {
    throw new Error("AUTH_SECRET is missing or shorter than 32 characters.");
  }

  return new SignJWT({
    email: user.email,
    name: user.name,
    picture: user.picture,
    role: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("tejofolio")
    .setAudience("tejofolio-admin")
    .setSubject(user.sub)
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey);
}

export async function verifyAdminSessionToken(
  token: string
): Promise<AdminSessionUser | null> {
  const secretKey = getSessionSecretKey();
  const adminEmail = getAdminEmail();
  if (!secretKey || !adminEmail) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      issuer: "tejofolio",
      audience: "tejofolio-admin",
      algorithms: ["HS256"],
    });

    if (payload.role !== "admin" || typeof payload.email !== "string") {
      return null;
    }

    const email = payload.email.trim().toLowerCase();
    if (!safeEqualString(email, adminEmail)) {
      return null;
    }

    return {
      sub: typeof payload.sub === "string" ? payload.sub : email,
      email,
      name: typeof payload.name === "string" ? payload.name : "Admin",
      picture: typeof payload.picture === "string" ? payload.picture : undefined,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

export async function requireAdminPage(
  nextPath = "/admin"
): Promise<AdminSessionUser> {
  const session = await getAdminSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(sanitizeNextPath(nextPath))}`);
  }
  return session;
}

export async function requireAdminAction(): Promise<AdminSessionUser> {
  const session = await getAdminSession();
  if (!session) {
    throw new UnauthorizedError("Admin authentication required.");
  }
  return session;
}

export async function setAdminSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
