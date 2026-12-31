"use client";

import {
  deleteCareerAction,
  saveCareerAction,
  toggleCareerPublishAction,
} from "@/app/admin/actions";
import type {
  CareerAdditionalSection,
  CareerDocumentation,
  CareerRecord,
  CareerRelatedLink,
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

interface CareersManagerProps {
  initialCareers: CareerRecord[];
  dbConnected: boolean;
}

const inputClass =
  "w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function toDateInputValue(stored: string): string {
  const trimmed = stored.trim();
  if (!trimmed || trimmed.toLowerCase() === "present") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const parts = trimmed.split(/\s+/);
  if (parts.length < 2) return "";

  const monthIndex = MONTH_NAMES.findIndex(
    (name) => name.toLowerCase() === parts[0].toLowerCase()
  );
  const year = parts[1];
  if (monthIndex === -1 || !/^\d{4}$/.test(year)) return "";

  const month = String(monthIndex + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

function fromDateInputValue(isoDate: string): string {
  const trimmed = isoDate.trim();
  const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(trimmed);
  if (!match) return trimmed;

  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const monthName = MONTH_NAMES[monthIndex];
  if (!monthName) return trimmed;

  return `${monthName} ${year}`;
}

interface DraftCareer {
  id?: number;
  title: string;
  slug: string;
  position: string;
  logoUrl: string;
  logoAlt: string;
  startDateInput: string;
  endDateInput: string;
  isCurrentRole: boolean;
  description: string;
  achievements: string[];
  additionalSections: CareerAdditionalSection[];
  tags: SkillTagItem[];
  documentations: CareerDocumentation[];
  relatedLinks: CareerRelatedLink[];
  sortOrder: number;
  isPublished: boolean;
}

function emptyDraft(sortOrder: number): DraftCareer {
  return {
    title: "",
    slug: "",
    position: "",
    logoUrl: "",
    logoAlt: "company logo",
    startDateInput: "",
    endDateInput: "",
    isCurrentRole: true,
    description: "",
    achievements: [""],
    additionalSections: [],
    tags: [],
    documentations: [],
    relatedLinks: [],
    sortOrder,
    isPublished: false,
  };
}

export default function CareersManager({
  initialCareers,
  dbConnected,
}: CareersManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<DraftCareer | null>(null);
  const [autoSlug, setAutoSlug] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleNew() {
    setFeedback(null);
    setAutoSlug(true);
    setDraft(emptyDraft(initialCareers.length));
  }

  function handleEdit(career: CareerRecord) {
    setFeedback(null);
    setAutoSlug(false);
    setDraft({
      id: career.id,
      title: career.title,
      slug: career.slug,
      position: career.position,
      logoUrl: career.logoUrl ?? "",
      logoAlt: career.logoAlt,
      startDateInput: toDateInputValue(career.startDate),
      endDateInput: toDateInputValue(career.endDate),
      isCurrentRole: career.endDate.trim().toLowerCase() === "present",
      description: career.description,
      achievements: [...career.achievements],
      additionalSections: career.additionalSections.map((s) => ({
        titleSection: s.titleSection,
        content: [...s.content],
      })),
      tags: career.tags.map((t) => ({ ...t })),
      documentations: career.documentations.map((d) => ({
        ...d,
        type: d.type ?? (/\.pdf(\?.*|#.*)?$/i.test(d.link) ? "pdf" : "image"),
      })),
      relatedLinks: career.relatedLinks.map((l) => ({ ...l })),
      sortOrder: career.sortOrder,
      isPublished: career.isPublished,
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
      const result = await saveCareerAction({
        id: draft.id,
        title: draft.title,
        slug: draft.slug,
        position: draft.position,
        logoUrl: draft.logoUrl.trim() || null,
        logoAlt: draft.logoAlt,
        startDate: fromDateInputValue(draft.startDateInput),
        endDate: draft.isCurrentRole
          ? "Present"
          : fromDateInputValue(draft.endDateInput),
        description: draft.description,
        achievements: draft.achievements.filter((a) => a.trim().length > 0),
        additionalSections: draft.additionalSections,
        tags: draft.tags.filter((t) => t.text.trim().length > 0),
        documentations: draft.documentations.filter(
          (d) => d.caption.trim() && d.link.trim()
        ),
        relatedLinks: draft.relatedLinks.filter((l) => l.link.trim().length > 0),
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

  function handleTogglePublish(career: CareerRecord) {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleCareerPublishAction(
        career.id,
        !career.isPublished
      );
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  function handleDelete(career: CareerRecord) {
    if (!window.confirm(`Delete career "${career.title}"?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteCareerAction(career.id);
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        if (draft?.id === career.id) setDraft(null);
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
            Careers
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Create, edit, publish, or draft work experiences, bootcamps, and
            freelance engagements.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNew}
          disabled={isPending}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Icon path={mdiPlus} size={0.85} />
          <span>New Career</span>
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
              {draft.id ? "Edit Career" : "Create Career"}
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
              <label htmlFor="career-title" className={labelClass}>
                Title
              </label>
              <input
                id="career-title"
                type="text"
                required
                value={draft.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="career-slug" className={labelClass}>
                Slug (URL path)
              </label>
              <input
                id="career-slug"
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
            <div>
              <label htmlFor="career-position" className={labelClass}>
                Position
              </label>
              <input
                id="career-position"
                type="text"
                required
                value={draft.position}
                onChange={(e) => setDraft({ ...draft, position: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="career-start" className={labelClass}>
                  Start Date
                </label>
                <input
                  id="career-start"
                  type="date"
                  required
                  value={draft.startDateInput}
                  onChange={(e) =>
                    setDraft({ ...draft, startDateInput: e.target.value })
                  }
                  className={`${inputClass} [color-scheme:light] dark:[color-scheme:dark]`}
                />
                {draft.startDateInput && (
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Display: {fromDateInputValue(draft.startDateInput)}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="career-end" className={labelClass}>
                  End Date
                </label>
                <input
                  id="career-end"
                  type="date"
                  required={!draft.isCurrentRole}
                  disabled={draft.isCurrentRole}
                  min={draft.startDateInput || undefined}
                  value={draft.isCurrentRole ? "" : draft.endDateInput}
                  onChange={(e) =>
                    setDraft({ ...draft, endDateInput: e.target.value })
                  }
                  className={`${inputClass} [color-scheme:light] dark:[color-scheme:dark] disabled:opacity-50 disabled:cursor-not-allowed`}
                />
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={draft.isCurrentRole}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          isCurrentRole: e.target.checked,
                          endDateInput: e.target.checked
                            ? ""
                            : draft.endDateInput,
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Currently working here (Present)
                  </label>
                  {(draft.isCurrentRole || draft.endDateInput) && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Display:{" "}
                      {draft.isCurrentRole
                        ? "Present"
                        : fromDateInputValue(draft.endDateInput)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label htmlFor="career-sort" className={labelClass}>
                Sort Order
              </label>
              <input
                id="career-sort"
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
            <label htmlFor="career-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="career-description"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="career-logo" className={labelClass}>
                  Logo URL or Asset Key (optional)
                </label>
                <input
                  id="career-logo"
                  type="text"
                  list="career-asset-presets"
                  placeholder="https://... or asset:sea-lab"
                  value={draft.logoUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, logoUrl: e.target.value })
                  }
                  className={inputClass}
                />
                <datalist id="career-asset-presets">
                  <option value="asset:sea-lab" />
                  <option value="asset:bangkit" />
                  <option value="asset:freelance" />
                </datalist>
              </div>
              <div>
                <label htmlFor="career-logo-alt" className={labelClass}>
                  Logo Alt Text
                </label>
                <input
                  id="career-logo-alt"
                  type="text"
                  required
                  value={draft.logoAlt}
                  onChange={(e) =>
                    setDraft({ ...draft, logoAlt: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <MediaUploader
              folder="careers"
              accept="image/jpeg,image/png,image/webp,image/avif"
              label="Upload Career Logo to ImageKit"
              currentUrl={
                draft.logoUrl.startsWith("http") ? draft.logoUrl : undefined
              }
              onUploaded={(info) =>
                setDraft((prev) =>
                  prev ? { ...prev, logoUrl: info.url } : prev
                )
              }
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <TagListEditor
              label="Skill Tags"
              tags={draft.tags}
              onChange={(tags) => setDraft({ ...draft, tags })}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <StringListEditor
              label="Achievements"
              items={draft.achievements}
              onChange={(achievements) => setDraft({ ...draft, achievements })}
              placeholder="Describe an engineering achievement..."
              addButtonLabel="Add Achievement"
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Additional Sections
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    additionalSections: [
                      ...draft.additionalSections,
                      { titleSection: "", content: [""] },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPlus} size={0.65} />
                <span>Add Section</span>
              </button>
            </div>

            {draft.additionalSections.map((section, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={section.titleSection}
                    placeholder="Section heading"
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        additionalSections: draft.additionalSections.map(
                          (s, i) =>
                            i === idx
                              ? { ...s, titleSection: e.target.value }
                              : s
                        ),
                      })
                    }
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        additionalSections: draft.additionalSections.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    aria-label={`Remove additional section ${idx + 1}`}
                    className="size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex-shrink-0"
                  >
                    <Icon path={mdiTrashCanOutline} size={0.75} />
                  </button>
                </div>
                <StringListEditor
                  label="Bullets"
                  items={section.content}
                  onChange={(content) =>
                    setDraft({
                      ...draft,
                      additionalSections: draft.additionalSections.map((s, i) =>
                        i === idx ? { ...s, content } : s
                      ),
                    })
                  }
                  addButtonLabel="Add Bullet"
                />
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Documentation (Images &amp; PDFs)
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    documentations: [
                      ...draft.documentations,
                      { caption: "", link: "", type: "image" },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPlus} size={0.65} />
                <span>Add Document</span>
              </button>
            </div>

            {draft.documentations.map((doc, idx) => (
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
                      documentations: draft.documentations.map((d, i) =>
                        i === idx ? { ...d, caption: e.target.value } : d
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-3`}
                />
                <input
                  type="text"
                  value={doc.link}
                  placeholder="https://..."
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentations: draft.documentations.map((d, i) =>
                        i === idx ? { ...d, link: e.target.value } : d
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-6`}
                />
                <select
                  value={
                    doc.type ??
                    (/\.pdf(\?.*|#.*)?$/i.test(doc.link) ? "pdf" : "image")
                  }
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      documentations: draft.documentations.map((d, i) =>
                        i === idx
                          ? { ...d, type: e.target.value as "image" | "pdf" }
                          : d
                      ),
                    })
                  }
                  aria-label={`Document type for item ${idx + 1}`}
                  className={`${inputClass} sm:col-span-2`}
                >
                  <option value="image">image</option>
                  <option value="pdf">pdf</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      documentations: draft.documentations.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  aria-label={`Remove document ${idx + 1}`}
                  className="sm:col-span-1 size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60"
                >
                  <Icon path={mdiTrashCanOutline} size={0.75} />
                </button>
              </div>
            ))}

            <MediaUploader
              folder="careers"
              accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
              label="Upload & Append Image or PDF"
              onUploaded={(info) => {
                const isPdf =
                  info.fileType !== "image" || /\.pdf(\?.*)?$/i.test(info.url);
                setDraft((prev) =>
                  prev
                    ? {
                        ...prev,
                        documentations: [
                          ...prev.documentations,
                          {
                            caption: info.name,
                            link: info.url,
                            type: isPdf ? "pdf" : "image",
                          },
                        ],
                      }
                    : prev
                );
              }}
            />
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Related Links
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    relatedLinks: [
                      ...draft.relatedLinks,
                      { caption: "", link: "", embededLink: false },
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
                  placeholder="Caption (optional)"
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      relatedLinks: draft.relatedLinks.map((l, i) =>
                        i === idx ? { ...l, caption: e.target.value } : l
                      ),
                    })
                  }
                  className={`${inputClass} sm:col-span-3`}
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
                  className={`${inputClass} sm:col-span-6`}
                />
                <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(item.embededLink)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        relatedLinks: draft.relatedLinks.map((l, i) =>
                          i === idx
                            ? { ...l, embededLink: e.target.checked }
                            : l
                        ),
                      })
                    }
                    className="rounded border-slate-300"
                  />
                  Embed
                </label>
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
              <span>{isPending ? "Saving..." : "Save Career"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {initialCareers.map((career) => (
          <div
            key={career.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {career.title}
                </h3>
                <span
                  className={
                    career.isPublished
                      ? "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50"
                      : "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                  }
                >
                  {career.isPublished ? "Published" : "Draft"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {career.position} &bull; {career.startDate} &ndash;{" "}
                {career.endDate} &bull; Order {career.sortOrder}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                /career-details/{career.slug}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
              {career.isPublished && (
                <Link
                  href={`/career-details/${career.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <Icon path={mdiOpenInNew} size={0.65} />
                  <span>View</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => handleEdit(career)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPencilOutline} size={0.65} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                disabled={isPending || !dbConnected}
                onClick={() => handleTogglePublish(career)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 disabled:opacity-50"
              >
                <Icon
                  path={career.isPublished ? mdiEyeOffOutline : mdiEyeOutline}
                  size={0.65}
                />
                <span>{career.isPublished ? "Unpublish" : "Publish"}</span>
              </button>
              <button
                type="button"
                disabled={isPending || !dbConnected}
                onClick={() => handleDelete(career)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 disabled:opacity-50"
              >
                <Icon path={mdiTrashCanOutline} size={0.65} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
