import {
  getAdminSession,
  isAuthConfigured,
  sanitizeNextPath,
} from "@/lib/auth";
import {
  mdiAlertCircleOutline,
  mdiArrowLeft,
  mdiGoogle,
  mdiShieldLock,
} from "@mdi/js";
import Icon from "@mdi/react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin Login | Jo's Portfolio",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const errorMessages: Record<string, string> = {
  unauthorized_email:
    "Access denied. This Google account is not authorized to manage this portfolio.",
  oauth_cancelled: "Google sign-in was cancelled. Please try again.",
  invalid_state:
    "The sign-in session expired or could not be verified. Please try again.",
  token_exchange:
    "Failed to complete sign-in with Google. Check your OAuth redirect URI and try again.",
  config:
    "Google OAuth is not fully configured yet. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ADMIN_EMAIL, and AUTH_SECRET (32+ chars) in .env.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  const nextPath = sanitizeNextPath(next);

  const session = await getAdminSession();
  if (session) {
    redirect(nextPath);
  }

  const configured = isAuthConfigured();
  const errorText = error
    ? errorMessages[error] ?? "Unable to sign in. Please try again."
    : !configured
      ? errorMessages.config
      : null;

  return (
    <section className="flex w-full items-center justify-center py-8 sm:py-16">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 sm:p-9 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <span className="size-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center">
            <Icon path={mdiShieldLock} size={1.2} />
          </span>
          <div className="space-y-1">
            <h1 className="font-black text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Admin Sign In
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Restricted to the portfolio owner&apos;s verified Google account.
            </p>
          </div>
        </div>

        {errorText && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 p-3.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
          >
            <Icon
              path={mdiAlertCircleOutline}
              size={0.85}
              className="flex-shrink-0 mt-0.5"
            />
            <span>{errorText}</span>
          </div>
        )}

        <div className="space-y-3">
          {configured ? (
            <a
              href={`/api/auth/google?next=${encodeURIComponent(nextPath)}`}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[44px] rounded-xl font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm hover:shadow hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <Icon path={mdiGoogle} size={0.9} />
              <span>Continue with Google</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 min-h-[44px] rounded-xl font-semibold text-sm text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-not-allowed"
            >
              <Icon path={mdiGoogle} size={0.9} />
              <span>Continue with Google</span>
            </button>
          )}

          <Link
            href="/dashboard"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl font-semibold text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Icon path={mdiArrowLeft} size={0.8} />
            <span>Back to Portfolio</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
