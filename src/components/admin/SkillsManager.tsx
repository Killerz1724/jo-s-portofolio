"use client";

import {
  deleteSkillCategoryAction,
  saveSkillCategoryAction,
  toggleSkillCategoryPublishAction,
} from "@/app/admin/actions";
import type {
  SkillCategoryRecord,
  SkillEntry,
  SkillIconCategoryKey,
} from "@/db/schema";
import { SKILL_ICON_CATEGORY_KEYS, slugify } from "@/lib/admin-schemas";
import {
  mdiAlertCircleOutline,
  mdiCheckCircleOutline,
  mdiContentSaveOutline,
  mdiEyeOffOutline,
  mdiEyeOutline,
  mdiPencilOutline,
  mdiPlus,
  mdiTrashCanOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import MediaUploader from "./MediaUploader";

interface SkillsManagerProps {
  initialCategories: SkillCategoryRecord[];
  dbConnected: boolean;
}

const ASSET_PRESETS = [
  "",
  "asset:react",
  "asset:nextjs",
  "asset:typescript",
  "asset:tailwind",
  "asset:golang",
  "asset:postgresql",
  "asset:tensorflow",
];

const inputClass =
  "w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5";

interface DraftCategory {
  id?: number;
  title: string;
  slug: string;
  subtitle: string;
  iconKey: SkillIconCategoryKey;
  sortOrder: number;
  isPublished: boolean;
  skills: SkillEntry[];
}

function emptyDraft(sortOrder: number): DraftCategory {
  return {
    title: "",
    slug: "",
    subtitle: "",
    iconKey: "code",
    sortOrder,
    isPublished: true,
    skills: [{ name: "", iconUrl: null, isPrimary: true }],
  };
}

export default function SkillsManager({
  initialCategories,
  dbConnected,
}: SkillsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<DraftCategory | null>(null);
  const [autoSlug, setAutoSlug] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleNew() {
    setFeedback(null);
    setAutoSlug(true);
    setDraft(emptyDraft(initialCategories.length));
  }

  function handleEdit(category: SkillCategoryRecord) {
    setFeedback(null);
    setAutoSlug(false);
    setDraft({
      id: category.id,
      title: category.title,
      slug: category.slug,
      subtitle: category.subtitle,
      iconKey: category.iconKey,
      sortOrder: category.sortOrder,
      isPublished: category.isPublished,
      skills: category.skills.map((s) => ({ ...s })),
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

  function handleSkillUpdate(index: number, patch: Partial<SkillEntry>) {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        skills: prev.skills.map((skill, i) =>
          i === index ? { ...skill, ...patch } : skill
        ),
      };
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setFeedback(null);

    startTransition(async () => {
      const result = await saveSkillCategoryAction({
        id: draft.id,
        title: draft.title,
        slug: draft.slug,
        subtitle: draft.subtitle,
        iconKey: draft.iconKey,
        sortOrder: Number(draft.sortOrder) || 0,
        isPublished: draft.isPublished,
        skills: draft.skills,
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

  function handleTogglePublish(category: SkillCategoryRecord) {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleSkillCategoryPublishAction(
        category.id,
        !category.isPublished
      );
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  function handleDelete(category: SkillCategoryRecord) {
    if (!window.confirm(`Delete skill category "${category.title}"?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteSkillCategoryAction(category.id);
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        if (draft?.id === category.id) setDraft(null);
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
            Skill Categories
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Organize primary (icon) and complementary skills shown on your
            dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={handleNew}
          disabled={isPending}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Icon path={mdiPlus} size={0.85} />
          <span>New Category</span>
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
          className="rounded-2xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-xl text-slate-900 dark:text-white">
              {draft.id ? "Edit Skill Category" : "Create Skill Category"}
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
              <label htmlFor="skill-title" className={labelClass}>
                Title
              </label>
              <input
                id="skill-title"
                type="text"
                required
                value={draft.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="skill-slug" className={labelClass}>
                Slug
              </label>
              <input
                id="skill-slug"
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

          <div>
            <label htmlFor="skill-subtitle" className={labelClass}>
              Subtitle
            </label>
            <input
              id="skill-subtitle"
              type="text"
              required
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="skill-iconKey" className={labelClass}>
                Category Icon
              </label>
              <select
                id="skill-iconKey"
                value={draft.iconKey}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    iconKey: e.target.value as SkillIconCategoryKey,
                  })
                }
                className={inputClass}
              >
                {SKILL_ICON_CATEGORY_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="skill-sortOrder" className={labelClass}>
                Sort Order
              </label>
              <input
                id="skill-sortOrder"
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
              Published
            </label>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Skills ({draft.skills.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    skills: [
                      ...draft.skills,
                      { name: "", iconUrl: null, isPrimary: false },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPlus} size={0.65} />
                <span>Add Skill</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {draft.skills.map((skill, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700"
                >
                  <input
                    type="text"
                    required
                    value={skill.name}
                    onChange={(e) =>
                      handleSkillUpdate(index, { name: e.target.value })
                    }
                    placeholder="Skill name"
                    className={`${inputClass} sm:col-span-4`}
                  />
                  <input
                    type="text"
                    value={skill.iconUrl ?? ""}
                    onChange={(e) =>
                      handleSkillUpdate(index, {
                        iconUrl: e.target.value || null,
                      })
                    }
                    placeholder="Icon URL or asset:react"
                    list="skill-asset-presets"
                    className={`${inputClass} sm:col-span-5`}
                  />
                  <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={skill.isPrimary}
                      onChange={(e) =>
                        handleSkillUpdate(index, {
                          isPrimary: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300"
                    />
                    Primary
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        skills: draft.skills.filter((_, i) => i !== index),
                      })
                    }
                    aria-label={`Remove skill ${index + 1}`}
                    className="sm:col-span-1 size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60"
                  >
                    <Icon path={mdiTrashCanOutline} size={0.75} />
                  </button>
                </div>
              ))}
            </div>

            <datalist id="skill-asset-presets">
              {ASSET_PRESETS.filter(Boolean).map((preset) => (
                <option key={preset} value={preset} />
              ))}
            </datalist>

            <div className="pt-2">
              <MediaUploader
                folder="skills"
                accept="image/jpeg,image/png,image/webp,image/avif"
                label="Upload Custom Skill Icon (auto-copies URL below)"
              />
            </div>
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
              <span>{isPending ? "Saving..." : "Save Category"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialCategories.map((category) => (
          <div
            key={category.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {category.title}
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    /{category.slug} &bull; Order {category.sortOrder}
                  </p>
                </div>
                <span
                  className={
                    category.isPublished
                      ? "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50"
                      : "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
                  }
                >
                  {category.isPublished ? "Published" : "Draft"}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {category.subtitle}
              </p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {category.skills.length} skills (
                {category.skills.filter((s) => s.isPrimary).length} primary)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleEdit(category)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPencilOutline} size={0.65} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                disabled={isPending || !dbConnected}
                onClick={() => handleTogglePublish(category)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 disabled:opacity-50"
              >
                <Icon
                  path={category.isPublished ? mdiEyeOffOutline : mdiEyeOutline}
                  size={0.65}
                />
                <span>{category.isPublished ? "Unpublish" : "Publish"}</span>
              </button>
              <button
                type="button"
                disabled={isPending || !dbConnected}
                onClick={() => handleDelete(category)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 ml-auto disabled:opacity-50"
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
