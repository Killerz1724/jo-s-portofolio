import AdminNav from "@/components/admin/AdminNav";
import { requireAdminPage } from "@/lib/auth";
import { mdiLogout, mdiOpenInNew, mdiShieldLock } from "@mdi/js";
import Icon from "@mdi/react";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { logoutAction } from "./actions";

export const metadata: Metadata = {
  title: "Admin | Jo's Portfolio",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminPage("/admin");

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5">
      <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="size-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 flex items-center justify-center flex-shrink-0">
            <Icon path={mdiShieldLock} size={0.95} />
          </span>
          <div className="min-w-0">
            <p className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
              Portfolio Admin
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Signed in as {admin.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Icon path={mdiOpenInNew} size={0.75} />
            <span>View Live Site</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Icon path={mdiLogout} size={0.75} />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </div>

      <AdminNav />

      {children}
    </div>
  );
}
