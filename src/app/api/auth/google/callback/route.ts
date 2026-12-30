import {
  createAdminSessionToken,
  getAppUrl,
  getGoogleOAuthConfig,
  isSecureCookie,
  safeEqualString,
  sanitizeNextPath,
  verifyGoogleIdToken,
} from "@/lib/auth";
import {
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  OAUTH_VERIFIER_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth-constants";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const tokenResponseSchema = z.object({
  id_token: z.string().min(1),
});

function clearTempCookies(response: NextResponse) {
  const clearOptions = { path: "/api/auth/google" };
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, "", { ...clearOptions, maxAge: 0 });
  response.cookies.set(OAUTH_VERIFIER_COOKIE_NAME, "", { ...clearOptions, maxAge: 0 });
  response.cookies.set(OAUTH_NEXT_COOKIE_NAME, "", { ...clearOptions, maxAge: 0 });
}

export async function GET(request: NextRequest) {
  const appUrl = getAppUrl();

  const redirectWithCleanup = (path: string) => {
    const response = NextResponse.redirect(new URL(path, appUrl));
    response.headers.set("Cache-Control", "no-store");
    clearTempCookies(response);
    return response;
  };

  const config = getGoogleOAuthConfig();
  if (!config) {
    return redirectWithCleanup("/login?error=config");
  }

  const oauthError = request.nextUrl.searchParams.get("error");
  if (oauthError) {
    return redirectWithCleanup("/login?error=oauth_cancelled");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const cookieState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;
  const codeVerifier = request.cookies.get(OAUTH_VERIFIER_COOKIE_NAME)?.value;
  const cookieNext = request.cookies.get(OAUTH_NEXT_COOKIE_NAME)?.value;

  if (!code || !state || !cookieState || !codeVerifier) {
    return redirectWithCleanup("/login?error=invalid_state");
  }

  if (!safeEqualString(state, cookieState)) {
    return redirectWithCleanup("/login?error=invalid_state");
  }

  const redirectUri = `${appUrl}/api/auth/google/callback`;
  const tokenBody = new URLSearchParams({
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
    code_verifier: codeVerifier,
  });

  let tokenRes: Response;
  try {
    tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: tokenBody.toString(),
    });
  } catch {
    return redirectWithCleanup("/login?error=token_exchange");
  }

  if (!tokenRes.ok) {
    return redirectWithCleanup("/login?error=token_exchange");
  }

  const rawTokenJson: unknown = await tokenRes.json();
  const parsedToken = tokenResponseSchema.safeParse(rawTokenJson);
  if (!parsedToken.success) {
    return redirectWithCleanup("/login?error=token_exchange");
  }

  const adminUser = await verifyGoogleIdToken(parsedToken.data.id_token);
  if (!adminUser) {
    return redirectWithCleanup("/login?error=unauthorized_email");
  }

  const sessionToken = await createAdminSessionToken(adminUser);
  const destination = sanitizeNextPath(cookieNext);
  const response = redirectWithCleanup(destination);

  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
