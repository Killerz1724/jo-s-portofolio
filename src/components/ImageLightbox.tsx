"use client";

import { mdiClose, mdiMagnifyPlusOutline } from "@mdi/js";
import Icon from "@mdi/react";
import clsxm from "@riverfl0w/clsxm";
import Image from "next/image";
import React, { useEffect, useState } from "react";

interface ImageLightboxProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClassName?: string;
}

export default function ImageLightbox({
  src,
  alt,
  caption,
  className,
  aspectClassName = "aspect-[16/10]",
}: ImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(false);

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

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`View larger image: ${caption || alt}`}
        className={clsxm(
          "group block w-full text-left rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 shadow-sm hover:shadow-md hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          className
        )}
      >
        <span className={clsxm("relative block w-full overflow-hidden", aspectClassName)}>
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 size-9 rounded-full bg-slate-900/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 backdrop-blur-sm"
          >
            <Icon path={mdiMagnifyPlusOutline} size={0.85} />
          </span>
        </span>
        {caption && (
          <span className="block bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
            {caption}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={caption || alt}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setIsOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close image preview"
            className="fixed top-4 right-4 z-[101] size-11 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Icon path={mdiClose} size={1} />
          </button>

          <div
            className="flex flex-col items-center gap-3 w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-[75vh]">
              <Image
                src={src}
                alt={alt}
                fill
                sizes="95vw"
                className="object-contain"
              />
            </div>
            {caption && (
              <p className="text-sm font-medium text-slate-100 text-center px-4 py-1.5 rounded-lg bg-black/50">
                {caption}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
