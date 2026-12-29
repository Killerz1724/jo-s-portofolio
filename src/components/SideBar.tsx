"use client";

import {
  mdiBriefcase,
  mdiClose,
  mdiFileDocumentMultiple,
  mdiForum,
  mdiHammerScrewdriver,
  mdiHome,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import Tooltip from "./Tooltip";

interface SideBarProps {
  onClose?: () => void;
}

const navItems = [
  { id: "headline", label: "Dashboard", icon: mdiHome, href: "/dashboard#headline" },
  {
    id: "skills",
    label: "My Skills",
    icon: mdiHammerScrewdriver,
    href: "/dashboard#skills",
  },
  { id: "career", label: "My Careers", icon: mdiBriefcase, href: "/dashboard#career" },
  {
    id: "projects",
    label: "My Projects",
    icon: mdiFileDocumentMultiple,
    href: "/dashboard#projects",
  },
  { id: "contact", label: "Contact Me", icon: mdiForum, href: "/dashboard#contact" },
];

const SideBar: React.FC<SideBarProps> = ({ onClose }) => {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [scrollSection, setScrollSection] = useState<string>("headline");

  useEffect(() => {
    if (pathname !== "/dashboard") return;

    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 48
      ) {
        setScrollSection("contact");
        return;
      }

      const scrollPosition = window.scrollY + 250;
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setScrollSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const activeSection = pathname.startsWith("/career-details")
    ? "career"
    : pathname.startsWith("/project-details")
      ? "projects"
      : scrollSection;

  if (onClose) {
    return (
      <motion.aside
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -280, right: 0 }}
        dragElastic={{ left: 0.1, right: 0 }}
        dragSnapToOrigin
        onDragEnd={(_, info) => {
          if (info.offset.x < -70 || info.velocity.x < -300) {
            onClose();
          }
        }}
        className="fixed inset-y-0 left-0 z-[60] w-64 max-w-[80vw] h-[100dvh] overflow-y-auto bg-blue-600 dark:bg-slate-900 border-r border-blue-500/30 dark:border-slate-800 shadow-2xl text-white p-5 flex flex-col gap-2 lg:hidden touch-pan-y"
        aria-label="Mobile Navigation"
      >
        <div className="flex items-center justify-between pb-4 mb-2 border-b border-white/15 dark:border-slate-800">
          <Link
            href="/dashboard#headline"
            onClick={onClose}
            className="font-extrabold text-xl tracking-tight text-white hover:text-blue-100 transition-colors"
          >
            Tejo<span className="text-blue-200 dark:text-blue-400">folio</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="size-11 rounded-xl flex items-center justify-center hover:bg-white/15 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Close navigation menu"
          >
            <Icon path={mdiClose} size={1} color="currentColor" />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onClose}
                className={clsx(
                  "flex items-center gap-3 px-4 py-3 min-h-[44px] rounded-xl font-semibold text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                  isActive
                    ? "bg-white/20 text-white dark:bg-blue-600/25 dark:text-blue-400 ring-1 ring-white/30 dark:ring-blue-500/40"
                    : "text-white/85 hover:text-white hover:bg-white/10 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70"
                )}
              >
                <Icon path={item.icon} className="size-5 flex-shrink-0" color="currentColor" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </motion.aside>
    );
  }

  return (
    <aside
      className="fixed z-40 left-0 top-0 flex flex-col h-screen justify-center items-center ml-2 lg:ml-6 text-white pointer-events-none"
      aria-label="Sidebar Navigation"
    >
      <nav className="flex flex-col min-h-[16rem] rounded-3xl items-center gap-3 lg:gap-4 p-3 lg:p-3.5 bg-blue-500/95 dark:bg-slate-900/95 dark:border dark:border-slate-800 shadow-2xl backdrop-blur-md text-white transition-colors duration-300 pointer-events-auto">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <Tooltip key={item.id} text={item.label} position="right">
              <Link
                href={item.href}
                aria-label={item.label}
                className={clsx(
                  "size-11 rounded-2xl flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                  isActive
                    ? "bg-white/25 text-white dark:bg-blue-600/30 dark:text-blue-400 shadow-sm ring-2 ring-white/50 dark:ring-blue-500/50 scale-105"
                    : "text-white/80 hover:text-white hover:bg-white/10 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60 hover:scale-105"
                )}
              >
                <Icon
                  path={item.icon}
                  className="size-6"
                  color="currentColor"
                />
              </Link>
            </Tooltip>
          );
        })}
      </nav>
    </aside>
  );
};

export default SideBar;
