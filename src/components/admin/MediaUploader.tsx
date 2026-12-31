"use client";

import {
  mdiAlertCircleOutline,
  mdiCheck,
  mdiCloudUploadOutline,
  mdiContentCopy,
  mdiOpenInNew,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import Image from "next/image";
import React, { useRef, useState } from "react";

export type MediaUploadFolder =
  | "profile"
  | "skills"
  | "careers"
  | "projects"
  | "cv";

export interface UploadedMediaInfo {
  url: string;
  fileId: string;
  name: string;
  fileType: string;
}

interface MediaUploaderProps {
  folder: MediaUploadFolder;
  accept?: string;
  label?: string;
  currentUrl?: string;
  onUploaded?: (result: UploadedMediaInfo) => void;
}

export default function MediaUploader({
  folder,
  accept = "image/jpeg,image/png,image/webp,image/avif,application/pdf,video/webm,video/mp4",
  label = "Upload Media to ImageKit",
  currentUrl,
  onUploaded,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<UploadedMediaInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const previewUrl = uploaded?.url ?? currentUrl ?? null;
  const isImagePreview =
    uploaded?.fileType === "image" ||
    Boolean(
      previewUrl && /\.(png|jpe?g|webp|avif)(\?.*)?$/i.test(previewUrl)
    );

  async function uploadFile(file: File) {
    setError(null);
    setCopied(false);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data: unknown = await response.json();
      if (!response.ok) {
        const message =
          data &&
          typeof data === "object" &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Upload failed. Please try again.";
        throw new Error(message);
      }

      if (
        !data ||
        typeof data !== "object" ||
        !("url" in data) ||
        typeof data.url !== "string" ||
        !("fileId" in data) ||
        typeof data.fileId !== "string" ||
        !("name" in data) ||
        typeof data.name !== "string" ||
        !("fileType" in data) ||
        typeof data.fileType !== "string"
      ) {
        throw new Error("Unexpected server response after upload.");
      }

      const info: UploadedMediaInfo = {
        url: data.url,
        fileId: data.fileId,
        name: data.name,
        fileType: data.fileType,
      };
      setUploaded(info);
      onUploaded?.(info);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to upload file."
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && !isUploading) {
      void uploadFile(file);
    }
  }

  async function handleCopyUrl() {
    if (!previewUrl) return;
    try {
      await navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy URL to clipboard.");
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isUploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={clsx(
          "rounded-2xl border-2 border-dashed p-6 text-center transition-colors",
          isDragging
            ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/30"
            : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={isUploading}
          className="sr-only"
          id={`media-uploader-${folder}`}
        />

        <div className="flex flex-col items-center gap-3">
          <span className="size-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Icon path={mdiCloudUploadOutline} size={1.1} />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {label}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Folder:{" "}
              <code className="font-mono text-slate-700 dark:text-slate-300">
                /jo-s-portfolio/{folder}
              </code>{" "}
              &bull; Images &le; 5 MB, PDF &le; 10 MB, Video &le; 25 MB
            </p>
          </div>
          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {isUploading ? "Uploading..." : "Choose File"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 p-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
        >
          <Icon
            path={mdiAlertCircleOutline}
            size={0.8}
            className="flex-shrink-0 mt-0.5"
          />
          <span>{error}</span>
        </div>
      )}

      {previewUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          {isImagePreview && (
            <div className="relative w-full max-w-sm aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <Image
                src={previewUrl}
                alt={uploaded?.name || "Uploaded media preview"}
                fill
                sizes="(max-width: 640px) 100vw, 384px"
                className="object-contain"
              />
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              readOnly
              value={previewUrl}
              aria-label="Uploaded media URL"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Icon path={copied ? mdiCheck : mdiContentCopy} size={0.7} />
                <span>{copied ? "Copied" : "Copy URL"}</span>
              </button>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Icon path={mdiOpenInNew} size={0.7} />
                <span>Open</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
