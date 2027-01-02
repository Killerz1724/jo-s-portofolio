"use client";

import {
  mdiAccountOutline,
  mdiBriefcase,
  mdiFileDocumentMultiple,
  mdiFilePdfBox,
  mdiHammerScrewdriver,
  mdiViewDashboardOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Overview", icon: mdiViewDashboardOutline },
  { href: "/admin/profile", label: "Profile & CV", icon: mdiAccountOutline },
  { href: "/admin/cv-builder", label: "CV Builder", icon: mdiFilePdfBox },
  { href: "/admin/skills", label: "Skills", icon: mdiHammerScrewdriver },
  { href: "/admin/careers", label: "Careers", icon: mdiBriefcase },
  { href: "/admin/projects", label: "Projects", icon: mdiFileDocumentMultiple },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin sections"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {tabs.map((tab) => {
        const isActive =
          tab.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={clsx(
              "inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
              isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
            )}
          >
            <Icon path={tab.icon} size={0.8} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
