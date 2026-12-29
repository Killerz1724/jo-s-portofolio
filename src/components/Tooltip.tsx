"use client";
import clsxm from "@riverfl0w/clsxm";
import React, { useState } from "react";

export default function Tooltip({
  children,
  tooltipClassname,
  containerClassname,
  position = "top",
  text,
}: {
  children: React.ReactNode;
  tooltipClassname?: React.HTMLAttributes<HTMLElement>["className"];
  containerClassname?: React.HTMLAttributes<HTMLElement>["className"];
  position?: "top" | "left" | "right" | "bottom";
  text: string;
}) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className={clsxm("relative inline-flex w-fit", containerClassname)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          role="tooltip"
          className={clsxm(
            "absolute z-30 pointer-events-none whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-100 dark:border dark:border-slate-700 shadow-lg animate-fade animate-duration-200",
            position === "top" && "bottom-full left-1/2 -translate-x-1/2 mb-2",
            position === "bottom" && "top-full left-1/2 -translate-x-1/2 mt-2",
            position === "left" && "right-full top-1/2 -translate-y-1/2 mr-2.5",
            position === "right" && "left-full top-1/2 -translate-y-1/2 ml-3",
            tooltipClassname
          )}
        >
          {text}
        </div>
      )}
    </div>
  );
}
