"use client";

import { mdiMenu } from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { MouseEvent, useEffect, useState } from "react";
import SideBar from "./SideBar";
import ThemeToggle from "./ThemeToggle";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleMenuToggle(e: MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  }

  return (
    <>
      <header
        className={clsx(
          "fixed top-0 left-0 z-40 lg:relative w-full flex justify-center px-4 py-3 lg:py-4 lg:px-10 bg-blue-500/95 dark:bg-slate-900/95 dark:border-b dark:border-slate-800 text-white backdrop-blur-md transition-colors duration-300 shadow-sm"
        )}
      >
        <div className="flex w-full max-w-[1200px] justify-between items-center relative z-20">
          {/* Left: Hamburger menu toggle on mobile + Brand logo on both mobile and desktop */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="lg:hidden size-11 flex items-center justify-center rounded-xl hover:bg-white/10 active:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={handleMenuToggle}
              aria-label="Toggle navigation menu"
              aria-expanded={isOpen}
            >
              <Icon path={mdiMenu} size={1.2} />
            </button>

            <Link
              href="/dashboard#headline"
              className="font-extrabold text-xl tracking-tight text-white hover:text-blue-100 transition-colors"
            >
              Tejo<span className="text-blue-200 dark:text-blue-400">folio</span>
            </Link>
          </div>

          {/* Right: Always anchored ThemeToggle button */}
          <div className="flex items-center gap-2 ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile Drawer SideBar rendered outside <header> so backdrop-blur-md does not clip fixed children */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.22,
              ease: "easeOut",
            }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
        )}
        {isOpen && (
          <SideBar key="mobile-sidebar" onClose={() => setIsOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
