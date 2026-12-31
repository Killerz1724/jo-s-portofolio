"use client";

import React, { useState } from "react";
import MediaUploader, { type MediaUploadFolder } from "./MediaUploader";

const FOLDERS: MediaUploadFolder[] = [
  "projects",
  "careers",
  "skills",
  "profile",
  "cv",
];

export default function MediaUploadTester() {
  const [folder, setFolder] = useState<MediaUploadFolder>("projects");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
          Target Folder
        </span>
        {FOLDERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFolder(item)}
            className={
              folder === item
                ? "px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-sm transition-colors"
                : "px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
            }
          >
            {item}
          </button>
        ))}
      </div>

      <MediaUploader
        key={folder}
        folder={folder}
        label={`Test Upload to /jo-s-portfolio/${folder}`}
      />
    </div>
  );
}
