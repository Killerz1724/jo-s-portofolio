import {
  createPkceChallenge,
  generateRandomBase64Url,
  getAppUrl,
  getGoogleOAuthConfig,
  isSecureCookie,
  sanitizeNextPath,
} from "@/lib/auth";
import {
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  OAUTH_TEMP_MAX_AGE_SECONDS,
  OAUTH_VERIFIER_COOKIE_NAME,
} from "@/lib/auth-constants";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const appUrl = getAppUrl();
  const config = getGoogleOAuthConfig();
  if (!config) {
    return NextResponse.redirect(new URL("/login?error=config", appUrl));
  }

  const nextPath = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
  const state = generateRandomBase64Url(32);
  const codeVerifier = generateRandomBase64Url(48);
  const codeChallenge = createPkceChallenge(codeVerifier);
  const redirectUri = `${appUrl}/api/auth/google/callback`;

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(authUrl);
  response.headers.set("Cache-Control", "no-store");

  const cookieOptions = {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax" as const,
    path: "/api/auth/google",
    maxAge: OAUTH_TEMP_MAX_AGE_SECONDS,
  };

  response.cookies.set(OAUTH_STATE_COOKIE_NAME, state, cookieOptions);
  response.cookies.set(OAUTH_VERIFIER_COOKIE_NAME, codeVerifier, cookieOptions);
  response.cookies.set(OAUTH_NEXT_COOKIE_NAME, nextPath, cookieOptions);

  return response;
}
