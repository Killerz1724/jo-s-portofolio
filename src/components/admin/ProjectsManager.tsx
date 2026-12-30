"use client";

import {
  deleteProjectAction,
  saveProjectAction,
  toggleProjectLiveAction,
  toggleProjectPublishAction,
} from "@/app/admin/actions";
import type {
  ProjectDocumentation,
  ProjectRecord,
  ProjectRelatedLink,
  SkillTagItem,
} from "@/db/schema";
import { slugify } from "@/lib/admin-schemas";
import {
  mdiAlertCircleOutline,
  mdiCheckCircleOutline,
  mdiContentSaveOutline,
  mdiEyeOffOutline,
  mdiEyeOutline,
  mdiOpenInNew,
  mdiPencilOutline,
  mdiPlus,
  mdiTrashCanOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import MediaUploader from "./MediaUploader";
import StringListEditor from "./StringListEditor";
import TagListEditor from "./TagListEditor";

interface ProjectsManagerProps {
  initialProjects: ProjectRecord[];
  dbConnected: boolean;
}

const inputClass =
  "w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5";

interface DraftProject {
  id?: number;
  title: string;
  slug: string;
  thumbnailUrl: string;
  description: string;
  techStack: SkillTagItem[];
  highlights: string[];
  features: string[];
  documentation: ProjectDocumentation[];
  relatedLinks: ProjectRelatedLink[];
  liveLink: string;
  isLiveAvailable: boolean;
  sortOrder: number;
  isPublished: boolean;
}

function emptyDraft(sortOrder: number): DraftProject {
  return {
    title: "",
    slug: "",
    thumbnailUrl: "",
    description: "",
    techStack: [],
    highlights: [""],
    features: [""],
    documentation: [],
    relatedLinks: [],
    liveLink: "",
    isLiveAvailable: true,
    sortOrder,
    isPublished: false,
  };
}

export default function ProjectsManager({
  initialProjects,
  dbConnected,
}: ProjectsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<DraftProject | null>(null);
  const [autoSlug, setAutoSlug] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleNew() {
    setFeedback(null);
    setAutoSlug(true);
    setDraft(emptyDraft(initialProjects.length));
  }

  function handleEdit(project: ProjectRecord) {
    setFeedback(null);
    setAutoSlug(false);
    setDraft({
      id: project.id,
      title: project.title,
      slug: project.slug,
      thumbnailUrl: project.thumbnailUrl,
      description: project.description,
      techStack: project.techStack.map((t) => ({ ...t })),
      highlights: [...project.highlights],
      features: [...project.features],
      documentation: project.documentation.map((d) => ({ ...d })),
      relatedLinks: project.relatedLinks.map((l) => ({ ...l })),
      liveLink: project.liveLink ?? "",
      isLiveAvailable: project.isLiveAvailable,
      sortOrder: project.sortOrder,
      isPublished: project.isPublished,
    });
  }

  function handleTitleChange(title: string) {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        title,
        slug: autoSlug && !prev.id ? slugify(title) : prev.slug,
      };
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setFeedback(null);

    startTransition(async () => {
      const result = await saveProjectAction({
        id: draft.id,
        title: draft.title,
        slug: draft.slug,
        thumbnailUrl: draft.thumbnailUrl,
        description: draft.description,
        techStack: draft.techStack.filter((t) => t.text.trim().length > 0),
        highlights: draft.highlights.filter((h) => h.trim().length > 0),
        features: draft.features.filter((f) => f.trim().length > 0),
        documentation: draft.documentation.filter(
          (d) => d.caption.trim() && d.src.trim()
        ),
        relatedLinks: draft.relatedLinks.filter((l) => l.link.trim().length > 0),
        liveLink: draft.liveLink.trim() || null,
        isLiveAvailable: draft.isLiveAvailable,
        sortOrder: Number(draft.sortOrder) || 0,
        isPublished: draft.isPublished,
      });

      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        setDraft(null);
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  function handleTogglePublish(project: ProjectRecord) {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleProjectPublishAction(
        project.id,
        !project.isPublished
      );
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  function handleToggleLive(project: ProjectRecord) {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleProjectLiveAction(
        project.id,
        !project.isLiveAvailable
      );
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  function handleDelete(project: ProjectRecord) {
    if (!window.confirm(`Delete project "${project.title}"?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteProjectAction(project.id);
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        if (draft?.id === project.id) setDraft(null);
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-extrabold text-2xl text-slate-900 dark:text-white">
            Projects
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Create, edit, publish, or draft portfolio projects and upload
            thumbnails, screenshots, or demo videos.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNew}
          disabled={isPending}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Icon path={mdiPlus} size={0.85} />
          <span>New Project</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={
            feedback.type === "success"
              ? "flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 p-3.5 text-sm text-emerald-700 dark:text-emerald-300"
              : "flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 p-3.5 text-sm text-rose-700 dark:text-rose-300"
          }
        >
          <Icon
            path={
              feedback.type === "success"
                ? mdiCheckCircleOutline
                : mdiAlertCircleOutline
            }
            size={0.85}
          />
          <span>{feedback.text}</span>
        </div>
      )}

      {draft && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-xl text-slate-900 dark:text-white">
              {draft.id ? "Edit Project" : "Create Project"}
            </h2>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-title" className={labelClass}>
                Title
              </label>
              <input
                id="project-title"
                type="text"
                required
                value={draft.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="project-slug" className={labelClass}>
                Slug (URL path)
              </label>
              <input
                id="project-slug"
                type="text"
                required
                value={draft.slug}
                onChange={(e) => {
                  setAutoSlug(false);
                  setDraft({ ...draft, slug: e.target.value });
                }}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label htmlFor="project-sort" className={labelClass}>
                Sort Order
              </label>
              <input
                id="project-sort"
                type="number"
                min={0}
                value={draft.sortOrder}
                onChange={(e) =>
                  setDraft({ ...draft, sortOrder: Number(e.target.value) })
                }
                className={inputClass}
              />
            </div>
            <label className="inline-flex items-center gap-2 min-h-[40px] text-sm font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) =>
                  setDraft({ ...draft, isPublished: e.target.checked })
                }
                className="rounded border-slate-300"
              />
              Published (visible on live site)
            </label>
          </div>

          <div>
            <label htmlFor="project-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="project-description"
              rows={3}
              required
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label htmlFor="project-thumbnail" className={labelClass}>
                Thumbnail URL
              </label>
              <input
                id="project-thumbnail"
                type="text"
                required
                placeholder="https://..."
                value={draft.thumbnailUrl}
                onChange={(e) =>
                  setDraft({ ...draft, thumbnailUrl: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <MediaUploader
              folder="projects"
              accept="image/jpeg,image/png,image/webp,image/avif"
              label="Upload Project Thumbnail to ImageKit"
              currentUrl={draft.thumbnailUrl || undefined}
              onUploaded={(info) =>
                setDraft((prev) =>
                  prev ? { ...prev, thumbnailUrl: info.url } : prev
                )
              }
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <TagListEditor
              label="Tech Stack"
              tags={draft.techStack}
              onChange={(techStack) => setDraft({ ...draft, techStack })}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <StringListEditor
              label="Key Features"
              items={draft.features}
              onChange={(features) => setDraft({ ...draft, features })}
              placeholder="Describe a user-facing feature..."
              addButtonLabel="Add Feature"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <StringListEditor
              label="Engineering Highlights"
              items={draft.highlights}
              onChange={(highlights) => setDraft({ ...draft, highlights })}
              placeholder="Describe an architecture decision or highlight..."
              addButtonLabel="Add Highlight"
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Documentation (Images &amp; Videos)
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    documentation: [
                      ...draft.documentation,
                      { caption: "", src: "", type: "image" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPlus} size={0.65} />
                <span>Add Media</span>
              </button>
            </div>

            {draft.documentation.map((doc, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  value={doc.caption}
                  placeholder="Caption"
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentation: draft.documentation.map((d, i) =>
                        i === idx ? { ...d, caption: e.target.value } : d
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-3`}
                />
                <input
                  type="text"
                  value={doc.src}
                  placeholder="https://..."
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentation: draft.documentation.map((d, i) =>
                        i === idx ? { ...d, src: e.target.value } : d
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-6`}
                />
                <select
                  value={doc.type}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentation: draft.documentation.map((d, i) =>
                        i === idx
                          ? { ...d, type: e.target.value as "image" | "video" }
                          : d
                      ),
                    })
                  }
                  aria-label={`Media type for documentation item ${idx + 1}`}
                  className={`${inputClass} sm:col-span-2`}
                >
                  <option value="image">image</option>
                  <option value="video">video</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      documentation: draft.documentation.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  aria-label={`Remove documentation item ${idx + 1}`}
                  className="sm:col-span-1 size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60"
                >
                  <Icon path={mdiTrashCanOutline} size={0.75} />
                </button>
              </div>
            ))}

            <MediaUploader
              folder="projects"
              accept="image/jpeg,image/png,image/webp,image/avif,video/webm,video/mp4"
              label="Upload & Append Screenshot or Demo Video"
              onUploaded={(info) => {
                const isVideo =
                  info.fileType !== "image" ||
                  /\.(webm|mp4)(\?.*)?$/i.test(info.url);
                setDraft((prev) =>
                  prev
                    ? {
                        ...prev,
                        documentation: [
                          ...prev.documentation,
                          {
                            caption: info.name,
                            src: info.url,
                            type: isVideo ? "video" : "image",
                          },
                        ],
                      }
                    : prev
                );
              }}
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Live Demo
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Keep your live URL saved here and toggle availability to mark it{" "}
                <strong className="font-semibold text-amber-600 dark:text-amber-400">
                  Out of Service
                </strong>{" "}
                when the deployment is offline.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-8">
                <label htmlFor="project-live-link" className={labelClass}>
                  Live Demo URL (optional)
                </label>
                <input
                  id="project-live-link"
                  type="text"
                  placeholder="https://demo.tejofolio.xyz/"
                  value={draft.liveLink}
                  onChange={(e) =>
                    setDraft({ ...draft, liveLink: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <label className="sm:col-span-4 inline-flex items-center gap-2 min-h-[40px] text-sm font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={draft.isLiveAvailable}
                  onChange={(e) =>
                    setDraft({ ...draft, isLiveAvailable: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                Live Demo Available
              </label>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Related Links (GitHub, Docs, etc.)
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    relatedLinks: [
                      ...draft.relatedLinks,
                      { caption: "", link: "" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPlus} size={0.65} />
                <span>Add Link</span>
              </button>
            </div>

            {draft.relatedLinks.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  value={item.caption ?? ""}
                  placeholder="Label (e.g. GitHub)"
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      relatedLinks: draft.relatedLinks.map((l, i) =>
                        i === idx ? { ...l, caption: e.target.value } : l
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-4`}
                />
                <input
                  type="text"
                  value={item.link}
                  placeholder="https://..."
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      relatedLinks: draft.relatedLinks.map((l, i) =>
                        i === idx ? { ...l, link: e.target.value } : l
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-7`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      relatedLinks: draft.relatedLinks.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  aria-label={`Remove link ${idx + 1}`}
                  className="sm:col-span-1 size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60"
                >
                  <Icon path={mdiTrashCanOutline} size={0.75} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !dbConnected}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 dark:disabled:bg-slate-700 transition-colors"
            >
              <Icon path={mdiContentSaveOutline} size={0.85} />
              <span>{isPending ? "Saving..." : "Save Project"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {initialProjects.map((project) => {
          const hasLiveUrl = Boolean(project.liveLink?.trim());
          return (
            <div
              key={project.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {project.title}
                  </h3>
                  <span
                    className={
                      project.isPublished
                        ? "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50"
                        : "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                    }
                  >
                    {project.isPublished ? "Published" : "Draft"}
                  </span>
                  {hasLiveUrl && (
                    <span
                      className={
                        project.isLiveAvailable
                          ? "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50"
                          : "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50"
                      }
                    >
                      {project.isLiveAvailable
                        ? "Live Online"
                        : "Live Out of Service"}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {project.techStack.length} tech tags &bull;{" "}
                  {project.features.length} features &bull; Order{" "}
                  {project.sortOrder}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                  /project-details/{project.slug}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                {project.isPublished && (
                  <Link
                    href={`/project-details/${project.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <Icon path={mdiOpenInNew} size={0.65} />
                    <span>View</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => handleEdit(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
                >
                  <Icon path={mdiPencilOutline} size={0.65} />
                  <span>Edit</span>
                </button>
                {hasLiveUrl && (
                  <button
                    type="button"
                    disabled={isPending || !dbConnected}
                    onClick={() => handleToggleLive(project)}
                    className={
                      project.isLiveAvailable
                        ? "inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 disabled:opacity-50"
                        : "inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 disabled:opacity-50"
                    }
                  >
                    <Icon
                      path={
                        project.isLiveAvailable
                          ? mdiAlertCircleOutline
                          : mdiCheckCircleOutline
                      }
                      size={0.65}
                    />
                    <span>
                      {project.isLiveAvailable
                        ? "Mark Live Offline"
                        : "Mark Live Online"}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isPending || !dbConnected}
                  onClick={() => handleTogglePublish(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 disabled:opacity-50"
                >
                  <Icon
                    path={project.isPublished ? mdiEyeOffOutline : mdiEyeOutline}
                    size={0.65}
                  />
                  <span>{project.isPublished ? "Unpublish" : "Publish"}</span>
                </button>
                <button
                  type="button"
                  disabled={isPending || !dbConnected}
                  onClick={() => handleDelete(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 disabled:opacity-50"
                >
                  <Icon path={mdiTrashCanOutline} size={0.65} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
