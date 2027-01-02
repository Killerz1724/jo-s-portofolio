"use client";

import {
  deleteCvDocumentAction,
  publishCvToProfileAction,
  saveCvDocumentAction,
} from "@/app/admin/actions";
import type {
  CareerRecord,
  CvDocumentData,
  CvDocumentRecord,
  ProfileRecord,
  ProjectRecord,
  SkillCategoryRecord,
} from "@/db/schema";
import {
  buildFreshCvFromPortfolio,
  cloneCvData,
  formatPdfDownloadName,
  sanitizePdfFileName,
} from "@/lib/cv-helpers";
import { generateCvPdf } from "@/lib/cv-pdf-generator";
import {
  mdiAlertCircleOutline,
  mdiCheckCircleOutline,
  mdiClose,
  mdiCloudUploadOutline,
  mdiContentCopy,
  mdiContentSaveOutline,
  mdiDownload,
  mdiEyeOutline,
  mdiFilePdfBox,
  mdiFullscreen,
  mdiPlus,
  mdiRefresh,
  mdiTrashCanOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "react-toastify";
import CvEducationSection from "./CvEducationSection";
import CvHeaderSection from "./CvHeaderSection";
import CvOrgSection from "./CvOrgSection";
import CvPreviewSheet from "./CvPreviewSheet";
import CvProjectsSection from "./CvProjectsSection";
import CvSkillsSection from "./CvSkillsSection";
import CvWorkSection from "./CvWorkSection";
import { cvInputClass, cvLabelClass } from "./cv-styles";

type EditorTab =
  | "header"
  | "education"
  | "work"
  | "projects"
  | "org"
  | "skills";

type PreviewMode = "live" | "pdf";
type MobilePane = "editor" | "live" | "pdf";

interface CvDraft {
  id?: number;
  clientKey: string;
  name: string;
  slug: string;
  fileName: string;
  data: CvDocumentData;
  publishedUrl: string | null;
}

interface CvBuilderWorkspaceProps {
  initialVersions: CvDocumentRecord[];
  profile: ProfileRecord;
  skillCategories: SkillCategoryRecord[];
  careers: CareerRecord[];
  projects: ProjectRecord[];
  dbConnected: boolean;
  tableMissing?: boolean;
}

function recordToDraft(record: CvDocumentRecord): CvDraft {
  return {
    id: record.id,
    clientKey: `db-${record.id}`,
    name: record.name,
    slug: record.slug,
    fileName: record.fileName,
    data: cloneCvData(record.data),
    publishedUrl: record.publishedUrl,
  };
}

function serializeDraft(draft: CvDraft): string {
  return JSON.stringify({
    name: draft.name,
    fileName: draft.fileName,
    data: draft.data,
  });
}

export default function CvBuilderWorkspace({
  initialVersions,
  profile,
  skillCategories,
  careers,
  projects,
  dbConnected,
  tableMissing = false,
}: CvBuilderWorkspaceProps) {
  const router = useRouter();
  const [isSaving, startSaving] = useTransition();
  const [isDeleting, startDeleting] = useTransition();

  const [versions, setVersions] = useState<CvDocumentRecord[]>(initialVersions);
  const [draft, setDraft] = useState<CvDraft>(() =>
    recordToDraft(initialVersions[0])
  );
  const [baselineSnapshot, setBaselineSnapshot] = useState<string>(() =>
    serializeDraft(recordToDraft(initialVersions[0]))
  );
  const [liveCvUrl, setLiveCvUrl] = useState<string>(profile.cvUrl);

  const [activeTab, setActiveTab] = useState<EditorTab>("header");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("live");
  const [mobilePane, setMobilePane] = useState<MobilePane>("editor");
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const [estimatedPages, setEstimatedPages] = useState(2);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [pdfPageCount, setPdfPageCount] = useState<number | null>(null);
  const [isCompilingPdf, setIsCompilingPdf] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showNewMenu, setShowNewMenu] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isDirty = useMemo(
    () => serializeDraft(draft) !== baselineSnapshot,
    [draft, baselineSnapshot]
  );

  // Clean up object URLs on unmount or regeneration
  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) {
        URL.revokeObjectURL(pdfPreviewUrl);
      }
    };
  }, [pdfPreviewUrl]);

  const compilePdfPreview = useCallback(async () => {
    setIsCompilingPdf(true);
    try {
      const { bytes, pageCount } = await generateCvPdf(draft.data, {
        documentTitle: draft.name,
      });
      const blob = new Blob([bytes.slice().buffer], {
        type: "application/pdf",
      });
      const nextUrl = URL.createObjectURL(blob);
      setPdfPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setPdfPageCount(pageCount);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to compile PDF.";
      toast.error(msg);
      setFeedback({ type: "error", text: msg });
    } finally {
      setIsCompilingPdf(false);
    }
  }, [draft.data, draft.name]);

  function selectVersion(record: CvDocumentRecord) {
    if (isDirty) {
      const proceed = window.confirm(
        "You have unsaved changes on the current version. Discard them and switch?"
      );
      if (!proceed) return;
    }
    const nextDraft = recordToDraft(record);
    setDraft(nextDraft);
    setBaselineSnapshot(serializeDraft(nextDraft));
    setConfirmDelete(false);
    setFeedback(null);
    setPdfPageCount(null);
  }

  function handleDuplicateCurrent() {
    const nextName = `${draft.name.trim() || "CV Version"} (Copy)`;
    const nextFile = `${sanitizePdfFileName(draft.fileName)}_Copy`;
    const copyDraft: CvDraft = {
      id: undefined,
      clientKey: `new-${Date.now()}`,
      name: nextName,
      slug: "",
      fileName: nextFile,
      data: cloneCvData(draft.data),
      publishedUrl: null,
    };
    setDraft(copyDraft);
    setBaselineSnapshot("");
    setShowNewMenu(false);
    setConfirmDelete(false);
    setFeedback({
      type: "success",
      text: `Duplicated as "${nextName}". Click Save Version to store it.`,
    });
  }

  function handleNewFromPortfolio() {
    const count = versions.length + 1;
    const nextName = `Tailored CV v${count}`;
    const freshDraft: CvDraft = {
      id: undefined,
      clientKey: `new-${Date.now()}`,
      name: nextName,
      slug: "",
      fileName: `CV_Tejo_Rifqi_Hananto_v${count}`,
      data: buildFreshCvFromPortfolio(
        profile,
        skillCategories,
        careers,
        projects
      ),
      publishedUrl: null,
    };
    setDraft(freshDraft);
    setBaselineSnapshot("");
    setShowNewMenu(false);
    setConfirmDelete(false);
    setFeedback({
      type: "success",
      text: `Created fresh draft "${nextName}" from your live portfolio. Customize it and click Save Version.`,
    });
  }

  function handleSaveVersion() {
    setFeedback(null);
    startSaving(async () => {
      const result = await saveCvDocumentAction({
        id: draft.id,
        name: draft.name,
        slug: draft.slug || undefined,
        fileName: draft.fileName,
        data: draft.data,
      });

      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        toast.error(result.error);
        return;
      }

      const saved = result.record;
      setVersions((prev) => {
        const exists = prev.some((v) => v.id === saved.id);
        const updated = exists
          ? prev.map((v) => (v.id === saved.id ? saved : v))
          : [saved, ...prev];
        return updated;
      });
      const syncedDraft = recordToDraft(saved);
      setDraft(syncedDraft);
      setBaselineSnapshot(serializeDraft(syncedDraft));
      setFeedback({ type: "success", text: result.message });
      toast.success(result.message);
      router.refresh();
    });
  }

  function handleDeleteVersion() {
    if (!draft.id) {
      const fallback = versions[0];
      if (fallback) {
        const nextDraft = recordToDraft(fallback);
        setDraft(nextDraft);
        setBaselineSnapshot(serializeDraft(nextDraft));
      }
      setConfirmDelete(false);
      return;
    }

    if (versions.length <= 1) {
      setFeedback({
        type: "error",
        text: "Keep at least one CV version.",
      });
      setConfirmDelete(false);
      return;
    }

    const deletingId = draft.id;
    startDeleting(async () => {
      const result = await deleteCvDocumentAction(deletingId);
      if (!result.ok) {
        setFeedback({ type: "error", text: result.error });
        toast.error(result.error);
        setConfirmDelete(false);
        return;
      }

      const remaining = versions.filter((v) => v.id !== deletingId);
      setVersions(remaining);
      if (remaining[0]) {
        const nextDraft = recordToDraft(remaining[0]);
        setDraft(nextDraft);
        setBaselineSnapshot(serializeDraft(nextDraft));
      }
      setConfirmDelete(false);
      setFeedback({ type: "success", text: result.message });
      toast.success(result.message);
      router.refresh();
    });
  }

  async function handleDownloadPdf() {
    setIsDownloading(true);
    setFeedback(null);
    try {
      const { bytes, pageCount } = await generateCvPdf(draft.data, {
        documentTitle: draft.name,
      });
      const downloadName = formatPdfDownloadName(draft.fileName);
      const blob = new Blob([bytes.slice().buffer], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = downloadName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setPdfPageCount(pageCount);
      toast.success(`Downloaded ${downloadName} (${pageCount} page${pageCount > 1 ? "s" : ""})`);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Failed to export PDF.";
      setFeedback({ type: "error", text: msg });
      toast.error(msg);
    } finally {
      setIsDownloading(false);
    }
  }

  async function handlePublishToPortfolio() {
    setIsPublishing(true);
    setFeedback(null);
    try {
      let currentCvId = draft.id;

      // Save version first if connected and unsaved so DB matches the published PDF
      if (dbConnected && !tableMissing && (isDirty || !currentCvId)) {
        const saveRes = await saveCvDocumentAction({
          id: draft.id,
          name: draft.name,
          slug: draft.slug || undefined,
          fileName: draft.fileName,
          data: draft.data,
        });
        if (!saveRes.ok) {
          throw new Error(saveRes.error);
        }
        currentCvId = saveRes.record.id;
        setVersions((prev) => {
          const exists = prev.some((v) => v.id === saveRes.record.id);
          return exists
            ? prev.map((v) => (v.id === saveRes.record.id ? saveRes.record : v))
            : [saveRes.record, ...prev];
        });
        const nextDraft = recordToDraft(saveRes.record);
        setDraft(nextDraft);
        setBaselineSnapshot(serializeDraft(nextDraft));
      }

      const { bytes, pageCount } = await generateCvPdf(draft.data, {
        documentTitle: draft.name,
      });
      const uploadFileName = formatPdfDownloadName(draft.fileName);
      const pdfFile = new File([bytes.slice().buffer], uploadFileName, {
        type: "application/pdf",
      });

      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("folder", "cv");

      const uploadResponse = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const uploadJson: unknown = await uploadResponse.json();
      if (!uploadResponse.ok) {
        const errMessage =
          uploadJson &&
          typeof uploadJson === "object" &&
          "error" in uploadJson &&
          typeof uploadJson.error === "string"
            ? uploadJson.error
            : "Failed to upload CV PDF to ImageKit.";
        throw new Error(errMessage);
      }

      if (
        !uploadJson ||
        typeof uploadJson !== "object" ||
        !("url" in uploadJson) ||
        typeof uploadJson.url !== "string"
      ) {
        throw new Error("Unexpected upload response from ImageKit.");
      }

      const uploadedUrl = uploadJson.url;
      const publishRes = await publishCvToProfileAction({
        cvId: currentCvId,
        cvUrl: uploadedUrl,
      });

      if (!publishRes.ok) {
        throw new Error(publishRes.error);
      }

      setLiveCvUrl(uploadedUrl);
      setPdfPageCount(pageCount);
      setDraft((prev) => ({ ...prev, publishedUrl: uploadedUrl }));
      setVersions((prev) =>
        prev.map((v) =>
          v.id === currentCvId ? { ...v, publishedUrl: uploadedUrl } : v
        )
      );
      setFeedback({ type: "success", text: publishRes.message });
      toast.success(publishRes.message);
      router.refresh();
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Failed to publish CV to live portfolio.";
      setFeedback({ type: "error", text: msg });
      toast.error(msg);
    } finally {
      setIsPublishing(false);
    }
  }

  function updateData(patch: Partial<CvDocumentData>) {
    setDraft((prev) => ({
      ...prev,
      data: { ...prev.data, ...patch },
    }));
  }

  const tabs: { id: EditorTab; label: string; count?: number; hidden?: boolean }[] = [
    { id: "header", label: "Header" },
    {
      id: "education",
      label: "Education",
      count: draft.data.education.filter((e) => e.included).length,
      hidden: !draft.data.sectionVisibility.education,
    },
    {
      id: "work",
      label: "Work",
      count: draft.data.workExperiences.filter((e) => e.included).length,
      hidden: !draft.data.sectionVisibility.work,
    },
    {
      id: "projects",
      label: "Projects",
      count:
        draft.data.featuredProjects.filter((e) => e.included).length +
        draft.data.compactProjects.filter((e) => e.included).length,
      hidden: !draft.data.sectionVisibility.projects,
    },
    {
      id: "org",
      label: "Org",
      count: draft.data.organisations.filter((e) => e.included).length,
      hidden: !draft.data.sectionVisibility.organisation,
    },
    {
      id: "skills",
      label: "Skills & Certs",
      count:
        draft.data.hardSkills.length +
        draft.data.certifications.filter((c) => c.included).length,
      hidden: !draft.data.sectionVisibility.skillsAndOther,
    },
  ];

  const isCurrentLive = Boolean(
    draft.publishedUrl && draft.publishedUrl === liveCvUrl
  );
  const shownPageCount = pdfPageCount ?? estimatedPages;

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Top Version Manager & Action Bar */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white tracking-tight">
                CV Builder
              </h1>
              {isCurrentLive && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50">
                  <Icon path={mdiCheckCircleOutline} size={0.55} />
                  Live on Portfolio
                </span>
              )}
              {isDirty && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                  Unsaved
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ATS-friendly A4 format synced with your scanned CV layout. Pick
              items from your portfolio and export multiple named versions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving || !dbConnected || tableMissing}
              onClick={handleSaveVersion}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Icon path={mdiContentSaveOutline} size={0.75} />
              <span>{isSaving ? "Saving..." : "Save Version"}</span>
            </button>

            <button
              type="button"
              disabled={isDownloading}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-950 border border-blue-200 dark:border-blue-900/60 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Icon path={mdiDownload} size={0.75} />
              <span>{isDownloading ? "Exporting..." : "Download PDF"}</span>
            </button>

            <button
              type="button"
              disabled={isPublishing || !dbConnected}
              onClick={() => void handlePublishToPortfolio()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 dark:disabled:bg-slate-700 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Icon path={mdiCloudUploadOutline} size={0.75} />
              <span>
                {isPublishing ? "Publishing..." : "Publish to Portfolio"}
              </span>
            </button>
          </div>
        </div>

        {/* Version Switcher Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          {versions.map((ver) => {
            const isSelected = draft.id === ver.id;
            const isVerLive = Boolean(
              ver.publishedUrl && ver.publishedUrl === liveCvUrl
            );
            return (
              <button
                key={ver.id}
                type="button"
                onClick={() => selectVersion(ver)}
                className={clsx(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  isSelected
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                )}
              >
                <Icon path={mdiFilePdfBox} size={0.65} />
                <span className="max-w-[160px] truncate">{ver.name}</span>
                {isVerLive && (
                  <span
                    className={clsx(
                      "px-1.5 py-0.5 rounded text-[10px] font-bold",
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                    )}
                  >
                    Live
                  </span>
                )}
              </button>
            );
          })}

          {!draft.id && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold border border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300">
              <Icon path={mdiFilePdfBox} size={0.65} />
              <span className="max-w-[160px] truncate">
                {draft.name} (New)
              </span>
            </span>
          )}

          <div className="relative flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => setShowNewMenu((prev) => !prev)}
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 border border-blue-200 dark:border-blue-900/60"
            >
              <Icon path={mdiPlus} size={0.65} />
              <span>New</span>
            </button>

            <button
              type="button"
              onClick={handleDuplicateCurrent}
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-200 dark:border-slate-700"
            >
              <Icon path={mdiContentCopy} size={0.6} />
              <span>Duplicate</span>
            </button>

            {confirmDelete ? (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDeleteVersion}
                  className="px-2.5 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={Boolean(draft.id) && versions.length <= 1}
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete current CV version"
                className="inline-flex items-center justify-center size-[38px] rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 border border-rose-200 dark:border-rose-900/60 disabled:opacity-40"
              >
                <Icon path={mdiTrashCanOutline} size={0.65} />
              </button>
            )}

            {showNewMenu && (
              <div className="absolute right-0 top-11 z-30 w-60 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-1.5 space-y-1">
                <button
                  type="button"
                  onClick={handleDuplicateCurrent}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Duplicate Current Version
                </button>
                <button
                  type="button"
                  onClick={handleNewFromPortfolio}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                >
                  Start Fresh from Portfolio
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Inline Rename Version & Export PDF Filename */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label htmlFor="cv-version-name" className={cvLabelClass}>
              Version Name
            </label>
            <input
              id="cv-version-name"
              type="text"
              value={draft.name}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g. Frontend Engineer CV"
              className={cvInputClass}
            />
          </div>
          <div>
            <label htmlFor="cv-pdf-filename" className={cvLabelClass}>
              PDF Download Filename
            </label>
            <div className="flex items-stretch">
              <input
                id="cv-pdf-filename"
                type="text"
                value={draft.fileName}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, fileName: e.target.value }))
                }
                placeholder="CV_Tejo_Rifqi_Hananto"
                className="flex-1 min-w-0 px-3 py-2 rounded-l-xl text-sm bg-slate-50 dark:bg-slate-800 border border-r-0 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="inline-flex items-center px-3 rounded-r-xl text-xs font-mono font-semibold bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                .pdf
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Exports as{" "}
              <code className="font-mono">
                {formatPdfDownloadName(draft.fileName)}
              </code>
            </p>
          </div>
        </div>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={clsx(
              "flex items-center gap-2 rounded-xl border p-3 text-xs sm:text-sm",
              feedback.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300"
            )}
          >
            <Icon
              path={
                feedback.type === "success"
                  ? mdiCheckCircleOutline
                  : mdiAlertCircleOutline
              }
              size={0.8}
              className="flex-shrink-0"
            />
            <span>{feedback.text}</span>
          </div>
        )}
      </section>

      {/* Mobile / Tablet Pane Toggle (< xl) */}
      <div className="flex xl:hidden items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        {(
          [
            { id: "editor", label: "Editor" },
            { id: "live", label: "Live A4" },
            { id: "pdf", label: "PDF Output" },
          ] as const
        ).map((pane) => (
          <button
            key={pane.id}
            type="button"
            onClick={() => {
              setMobilePane(pane.id);
              if (pane.id === "pdf") {
                setPreviewMode("pdf");
                void compilePdfPreview();
              }
              if (pane.id === "live") setPreviewMode("live");
            }}
            className={clsx(
              "flex-1 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors",
              mobilePane === pane.id
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            )}
          >
            {pane.label}
          </button>
        ))}
      </div>

      {/* Main Split-Screen Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] gap-5 items-start">
        {/* LEFT PANE: Tabbed Editor */}
        <section
          className={clsx(
            "rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden",
            mobilePane !== "editor" && "hidden xl:block"
          )}
        >
          <nav
            aria-label="CV sections"
            className="flex items-center gap-1.5 overflow-x-auto p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30"
          >
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={clsx(
                    "inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isSelected
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-blue-400"
                  )}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={clsx(
                        "px-1.5 py-0.5 rounded-md text-[10px] font-bold",
                        isSelected
                          ? "bg-white/20 text-white"
                          : tab.hidden
                            ? "bg-slate-200 dark:bg-slate-700 text-slate-500 line-through"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 sm:p-5">
            {activeTab === "header" && (
              <CvHeaderSection
                header={draft.data.header}
                profile={profile}
                onChange={(header) => updateData({ header })}
              />
            )}
            {activeTab === "education" && (
              <CvEducationSection
                entries={draft.data.education}
                isVisible={draft.data.sectionVisibility.education}
                onToggleVisible={() =>
                  updateData({
                    sectionVisibility: {
                      ...draft.data.sectionVisibility,
                      education: !draft.data.sectionVisibility.education,
                    },
                  })
                }
                onChange={(education) => updateData({ education })}
              />
            )}
            {activeTab === "work" && (
              <CvWorkSection
                entries={draft.data.workExperiences}
                portfolioCareers={careers}
                isVisible={draft.data.sectionVisibility.work}
                onToggleVisible={() =>
                  updateData({
                    sectionVisibility: {
                      ...draft.data.sectionVisibility,
                      work: !draft.data.sectionVisibility.work,
                    },
                  })
                }
                onChange={(workExperiences) => updateData({ workExperiences })}
              />
            )}
            {activeTab === "projects" && (
              <CvProjectsSection
                featuredProjects={draft.data.featuredProjects}
                compactProjects={draft.data.compactProjects}
                portfolioProjects={projects}
                isVisible={draft.data.sectionVisibility.projects}
                onToggleVisible={() =>
                  updateData({
                    sectionVisibility: {
                      ...draft.data.sectionVisibility,
                      projects: !draft.data.sectionVisibility.projects,
                    },
                  })
                }
                onChangeFeatured={(featuredProjects) =>
                  updateData({ featuredProjects })
                }
                onChangeCompact={(compactProjects) =>
                  updateData({ compactProjects })
                }
              />
            )}
            {activeTab === "org" && (
              <CvOrgSection
                entries={draft.data.organisations}
                isVisible={draft.data.sectionVisibility.organisation}
                onToggleVisible={() =>
                  updateData({
                    sectionVisibility: {
                      ...draft.data.sectionVisibility,
                      organisation: !draft.data.sectionVisibility.organisation,
                    },
                  })
                }
                onChange={(organisations) => updateData({ organisations })}
              />
            )}
            {activeTab === "skills" && (
              <CvSkillsSection
                hardSkills={draft.data.hardSkills}
                certifications={draft.data.certifications}
                customOtherRows={draft.data.customOtherRows}
                portfolioSkillCategories={skillCategories}
                isVisible={draft.data.sectionVisibility.skillsAndOther}
                onToggleVisible={() =>
                  updateData({
                    sectionVisibility: {
                      ...draft.data.sectionVisibility,
                      skillsAndOther:
                        !draft.data.sectionVisibility.skillsAndOther,
                    },
                  })
                }
                onChangeHardSkills={(hardSkills) => updateData({ hardSkills })}
                onChangeCertifications={(certifications) =>
                  updateData({ certifications })
                }
                onChangeCustomRows={(customOtherRows) =>
                  updateData({ customOtherRows })
                }
              />
            )}
          </div>
        </section>

        {/* RIGHT PANE: Sticky Preview */}
        <section
          className={clsx(
            "rounded-2xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm xl:sticky xl:top-6 overflow-hidden",
            mobilePane === "editor" && "hidden xl:block"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setPreviewMode("live");
                  if (mobilePane === "pdf") setMobilePane("live");
                }}
                className={clsx(
                  "inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-md text-xs font-semibold transition-colors",
                  previewMode === "live"
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                )}
              >
                <Icon path={mdiEyeOutline} size={0.6} />
                <span>Live A4</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewMode("pdf");
                  if (mobilePane === "live") setMobilePane("pdf");
                  void compilePdfPreview();
                }}
                className={clsx(
                  "inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-md text-xs font-semibold transition-colors",
                  previewMode === "pdf"
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-300"
                )}
              >
                <Icon path={mdiFilePdfBox} size={0.6} />
                <span>Compiled PDF</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {shownPageCount} {shownPageCount === 1 ? "page" : "pages"}
              </span>
              {previewMode === "pdf" && (
                <button
                  type="button"
                  onClick={() => void compilePdfPreview()}
                  aria-label="Refresh compiled PDF preview"
                  className="size-8 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                >
                  <Icon path={mdiRefresh} size={0.65} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(true)}
                aria-label="Expand preview fullscreen"
                className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Icon path={mdiFullscreen} size={0.65} />
                <span className="hidden sm:inline">Expand</span>
              </button>
            </div>
          </div>

          <div className="p-3 sm:p-4 max-h-[calc(100vh-140px)] overflow-y-auto">
            {previewMode === "live" ? (
              <CvPreviewSheet
                data={draft.data}
                onEstimatedPagesChange={setEstimatedPages}
              />
            ) : isCompilingPdf ? (
              <div className="h-[520px] flex items-center justify-center text-sm font-medium text-slate-500 dark:text-slate-400">
                Compiling ATS vector PDF...
              </div>
            ) : pdfPreviewUrl ? (
              <iframe
                src={pdfPreviewUrl}
                title="Compiled CV PDF preview"
                className="w-full h-[640px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white"
              />
            ) : (
              <div className="h-[520px] flex items-center justify-center text-sm text-slate-500">
                Click refresh to compile PDF preview.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Fullscreen Preview Modal */}
      {isFullscreenOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded CV preview"
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex flex-col p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-2xl px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {draft.name} ({formatPdfDownloadName(draft.fileName)})
              </span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {shownPageCount} {shownPageCount === 1 ? "page" : "pages"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700"
              >
                <Icon path={mdiDownload} size={0.65} />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                aria-label="Close fullscreen preview"
                className="size-9 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Icon path={mdiClose} size={0.8} />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-slate-200 dark:bg-slate-950 rounded-b-2xl p-4 sm:p-6">
            {previewMode === "pdf" && pdfPreviewUrl ? (
              <iframe
                src={pdfPreviewUrl}
                title="Fullscreen CV PDF preview"
                className="w-full h-full min-h-[75vh] rounded-lg border border-slate-300 dark:border-slate-700 bg-white"
              />
            ) : (
              <div className="max-w-[920px] mx-auto">
                <CvPreviewSheet data={draft.data} allowFullScale />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
