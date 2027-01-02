"use client";

import type {
  CvCompactProjectEntry,
  CvFeaturedProjectEntry,
  ProjectRecord,
} from "@/db/schema";
import {
  createClientId,
  makeBullets,
  moveArrayItem,
  projectToCvCompactEntry,
  projectToCvFeaturedEntry,
} from "@/lib/cv-helpers";
import {
  mdiArrowDown,
  mdiArrowUp,
  mdiChevronDown,
  mdiChevronUp,
  mdiPlus,
  mdiSync,
  mdiTrashCanOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import React, { useState } from "react";
import {
  cvActionChipClass,
  cvDangerIconBtnClass,
  cvIconBtnClass,
  cvInputClass,
  cvLabelClass,
  cvSubtleBtnClass,
} from "./cv-styles";

type ProjectPlacement = "hidden" | "featured" | "compact";

interface CvProjectsSectionProps {
  featuredProjects: CvFeaturedProjectEntry[];
  compactProjects: CvCompactProjectEntry[];
  portfolioProjects: ProjectRecord[];
  isVisible: boolean;
  onToggleVisible: () => void;
  onChangeFeatured: (next: CvFeaturedProjectEntry[]) => void;
  onChangeCompact: (next: CvCompactProjectEntry[]) => void;
}

export default function CvProjectsSection({
  featuredProjects,
  compactProjects,
  portfolioProjects,
  isVisible,
  onToggleVisible,
  onChangeFeatured,
  onChangeCompact,
}: CvProjectsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    featuredProjects[0]?.id ?? null
  );

  function getPlacement(slug: string): ProjectPlacement {
    const featured = featuredProjects.find((p) => p.sourceProjectSlug === slug);
    if (featured?.included) return "featured";
    const compact = compactProjects.find((p) => p.sourceProjectSlug === slug);
    if (compact?.included) return "compact";
    return "hidden";
  }

  function setPlacement(project: ProjectRecord, placement: ProjectPlacement) {
    if (placement === "hidden") {
      onChangeFeatured(
        featuredProjects.map((p) =>
          p.sourceProjectSlug === project.slug ? { ...p, included: false } : p
        )
      );
      onChangeCompact(
        compactProjects.map((p) =>
          p.sourceProjectSlug === project.slug ? { ...p, included: false } : p
        )
      );
      return;
    }

    if (placement === "featured") {
      onChangeCompact(
        compactProjects.map((p) =>
          p.sourceProjectSlug === project.slug ? { ...p, included: false } : p
        )
      );
      const existing = featuredProjects.find(
        (p) => p.sourceProjectSlug === project.slug
      );
      if (existing) {
        onChangeFeatured(
          featuredProjects.map((p) =>
            p.id === existing.id ? { ...p, included: true } : p
          )
        );
        setExpandedId(existing.id);
      } else {
        const mapped = projectToCvFeaturedEntry(project);
        onChangeFeatured([...featuredProjects, mapped]);
        setExpandedId(mapped.id);
      }
      return;
    }

    // compact
    onChangeFeatured(
      featuredProjects.map((p) =>
        p.sourceProjectSlug === project.slug ? { ...p, included: false } : p
      )
    );
    const existing = compactProjects.find(
      (p) => p.sourceProjectSlug === project.slug
    );
    if (existing) {
      onChangeCompact(
        compactProjects.map((p) =>
          p.id === existing.id ? { ...p, included: true } : p
        )
      );
    } else {
      onChangeCompact([...compactProjects, projectToCvCompactEntry(project)]);
    }
  }

  function handleSyncFeatured(entry: CvFeaturedProjectEntry) {
    if (!entry.sourceProjectSlug) return;
    const project = portfolioProjects.find(
      (p) => p.slug === entry.sourceProjectSlug
    );
    if (!project) return;
    const synced = projectToCvFeaturedEntry(project, entry);
    onChangeFeatured(
      featuredProjects.map((item) => (item.id === entry.id ? synced : item))
    );
  }

  function handleImportFeatures(entry: CvFeaturedProjectEntry) {
    if (!entry.sourceProjectSlug) return;
    const project = portfolioProjects.find(
      (p) => p.slug === entry.sourceProjectSlug
    );
    if (!project || project.features.length === 0) return;
    const existingTexts = new Set(
      entry.bullets.map((b) => b.text.trim().toLowerCase())
    );
    const extraBullets = makeBullets(
      project.features.filter((f) => !existingTexts.has(f.trim().toLowerCase())),
      `feat-${project.slug}`
    );
    if (extraBullets.length === 0) return;
    onChangeFeatured(
      featuredProjects.map((item) =>
        item.id === entry.id
          ? { ...item, bullets: [...item.bullets, ...extraBullets] }
          : item
      )
    );
  }

  function handleAddCustomFeatured() {
    const created: CvFeaturedProjectEntry = {
      id: createClientId("proj-custom"),
      sourceProjectSlug: null,
      title: "",
      subtitle: "",
      dateRange: "",
      description: "",
      included: true,
      bullets: [{ id: createClientId("proj-b"), text: "", included: true }],
    };
    onChangeFeatured([...featuredProjects, created]);
    setExpandedId(created.id);
  }

  function handleAddCustomCompact() {
    onChangeCompact([
      ...compactProjects,
      {
        id: createClientId("cproj-custom"),
        sourceProjectSlug: null,
        title: "",
        url: "",
        included: true,
      },
    ]);
  }

  function updateFeatured(id: string, patch: Partial<CvFeaturedProjectEntry>) {
    onChangeFeatured(
      featuredProjects.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    );
  }

  function updateFeaturedBullet(
    entryId: string,
    bulletId: string,
    patch: { text?: string; included?: boolean }
  ) {
    onChangeFeatured(
      featuredProjects.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              bullets: entry.bullets.map((b) =>
                b.id === bulletId ? { ...b, ...patch } : b
              ),
            }
          : entry
      )
    );
  }

  function addFeaturedBullet(entryId: string) {
    onChangeFeatured(
      featuredProjects.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              bullets: [
                ...entry.bullets,
                { id: createClientId("proj-b"), text: "", included: true },
              ],
            }
          : entry
      )
    );
  }

  function removeFeaturedBullet(entryId: string, bulletId: string) {
    onChangeFeatured(
      featuredProjects.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              bullets: entry.bullets.filter((b) => b.id !== bulletId),
            }
          : entry
      )
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Projects
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Assign projects as <strong>Featured</strong> (full section) or{" "}
            <strong>Compact</strong> (listed under bottom Projects line).
          </p>
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={onToggleVisible}
            className="rounded border-slate-300"
          />
          Show Projects section
        </label>
      </div>

      {/* Portfolio Projects Picker */}
      {portfolioProjects.length > 0 && (
        <div className="rounded-xl border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/25 p-3.5 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            Pick from Portfolio Projects
          </p>
          <div className="space-y-2">
            {portfolioProjects.map((project) => {
              const placement = getPlacement(project.slug);
              return (
                <div
                  key={project.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2"
                >
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {project.title}
                  </span>
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
                    {(["hidden", "featured", "compact"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPlacement(project, mode)}
                        className={clsx(
                          "px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                          placement === mode
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Featured Projects */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Featured Projects (Section 3)
          </h4>
          <button
            type="button"
            onClick={handleAddCustomFeatured}
            className={cvActionChipClass}
          >
            <Icon path={mdiPlus} size={0.65} />
            <span>Add Featured</span>
          </button>
        </div>

        {featuredProjects.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            No featured projects yet.
          </p>
        ) : (
          <div className="space-y-3">
            {featuredProjects.map((entry, index) => {
              const isExpanded = expandedId === entry.id;
              const linkedProject = entry.sourceProjectSlug
                ? portfolioProjects.find(
                    (p) => p.slug === entry.sourceProjectSlug
                  )
                : undefined;

              return (
                <div
                  key={entry.id}
                  className={clsx(
                    "rounded-xl border transition-colors overflow-hidden",
                    entry.included
                      ? "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
                      : "border-dashed border-slate-300 dark:border-slate-700 opacity-75"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={entry.included}
                        onChange={(e) =>
                          updateFeatured(entry.id, {
                            included: e.target.checked,
                          })
                        }
                        aria-label={`Include ${entry.title || "project"}`}
                        className="rounded border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : entry.id)
                        }
                        className="flex flex-col items-start min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {entry.title.trim() || "Untitled Project"}
                          </span>
                          {linkedProject && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                              Portfolio
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate w-full">
                          {entry.subtitle || "No subtitle"} &bull;{" "}
                          {entry.dateRange || "No dates"}
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() =>
                          onChangeFeatured(
                            moveArrayItem(featuredProjects, index, index - 1)
                          )
                        }
                        aria-label="Move project up"
                        className={cvIconBtnClass}
                      >
                        <Icon path={mdiArrowUp} size={0.65} />
                      </button>
                      <button
                        type="button"
                        disabled={index === featuredProjects.length - 1}
                        onClick={() =>
                          onChangeFeatured(
                            moveArrayItem(featuredProjects, index, index + 1)
                          )
                        }
                        aria-label="Move project down"
                        className={cvIconBtnClass}
                      >
                        <Icon path={mdiArrowDown} size={0.65} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : entry.id)
                        }
                        aria-label="Toggle project details"
                        className={cvIconBtnClass}
                      >
                        <Icon
                          path={isExpanded ? mdiChevronUp : mdiChevronDown}
                          size={0.75}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeFeatured(
                            featuredProjects.filter((p) => p.id !== entry.id)
                          )
                        }
                        aria-label="Remove featured project"
                        className={cvDangerIconBtnClass}
                      >
                        <Icon path={mdiTrashCanOutline} size={0.65} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-3 bg-white/70 dark:bg-slate-900/40">
                      {linkedProject && (
                        <div className="flex flex-wrap justify-end gap-2">
                          {linkedProject.features.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleImportFeatures(entry)}
                              className={cvSubtleBtnClass}
                            >
                              <Icon path={mdiPlus} size={0.65} />
                              <span>Import Features as Bullets</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleSyncFeatured(entry)}
                            className={cvSubtleBtnClass}
                          >
                            <Icon path={mdiSync} size={0.65} />
                            <span>Sync from Portfolio</span>
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className={cvLabelClass}>Project Title</label>
                          <input
                            type="text"
                            value={entry.title}
                            onChange={(e) =>
                              updateFeatured(entry.id, {
                                title: e.target.value,
                              })
                            }
                            className={cvInputClass}
                          />
                        </div>
                        <div>
                          <label className={cvLabelClass}>
                            Subtitle (after |)
                          </label>
                          <input
                            type="text"
                            value={entry.subtitle}
                            onChange={(e) =>
                              updateFeatured(entry.id, {
                                subtitle: e.target.value,
                              })
                            }
                            placeholder="Full-Stack Web Application"
                            className={cvInputClass}
                          />
                        </div>
                        <div>
                          <label className={cvLabelClass}>Date Range</label>
                          <input
                            type="text"
                            value={entry.dateRange}
                            onChange={(e) =>
                              updateFeatured(entry.id, {
                                dateRange: e.target.value,
                              })
                            }
                            placeholder="Aug 2025 - Sep 2025"
                            className={cvInputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={cvLabelClass}>
                          Short Description (Gray)
                        </label>
                        <textarea
                          rows={2}
                          value={entry.description}
                          onChange={(e) =>
                            updateFeatured(entry.id, {
                              description: e.target.value,
                            })
                          }
                          className={cvInputClass}
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                          <span className={cvLabelClass}>
                            Highlights / Bullets
                          </span>
                          <button
                            type="button"
                            onClick={() => addFeaturedBullet(entry.id)}
                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            + Add Bullet
                          </button>
                        </div>
                        {entry.bullets.map((bullet) => (
                          <div key={bullet.id} className="flex items-start gap-2">
                            <input
                              type="checkbox"
                              checked={bullet.included}
                              onChange={(e) =>
                                updateFeaturedBullet(entry.id, bullet.id, {
                                  included: e.target.checked,
                                })
                              }
                              aria-label="Include bullet"
                              className="mt-2.5 rounded border-slate-300"
                            />
                            <textarea
                              rows={2}
                              value={bullet.text}
                              onChange={(e) =>
                                updateFeaturedBullet(entry.id, bullet.id, {
                                  text: e.target.value,
                                })
                              }
                              className={cvInputClass}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                removeFeaturedBullet(entry.id, bullet.id)
                              }
                              aria-label="Delete bullet"
                              className={cvDangerIconBtnClass}
                            >
                              <Icon path={mdiTrashCanOutline} size={0.65} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact Projects List */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Compact Projects List (Bottom &ldquo;Projects:&rdquo; Line)
            </h4>
          </div>
          <button
            type="button"
            onClick={handleAddCustomCompact}
            className={cvActionChipClass}
          >
            <Icon path={mdiPlus} size={0.65} />
            <span>Add Compact</span>
          </button>
        </div>

        <div className="space-y-2">
          {compactProjects.map((item, index) => (
            <div
              key={item.id}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5"
            >
              <input
                type="checkbox"
                checked={item.included}
                onChange={(e) =>
                  onChangeCompact(
                    compactProjects.map((p) =>
                      p.id === item.id ? { ...p, included: e.target.checked } : p
                    )
                  )
                }
                aria-label={`Include ${item.title || "compact project"}`}
                className="rounded border-slate-300"
              />
              <input
                type="text"
                value={item.title}
                onChange={(e) =>
                  onChangeCompact(
                    compactProjects.map((p) =>
                      p.id === item.id ? { ...p, title: e.target.value } : p
                    )
                  )
                }
                placeholder="Project name"
                className={cvInputClass}
              />
              <input
                type="text"
                value={item.url}
                onChange={(e) =>
                  onChangeCompact(
                    compactProjects.map((p) =>
                      p.id === item.id ? { ...p, url: e.target.value } : p
                    )
                  )
                }
                placeholder="github.com/..."
                className={cvInputClass}
              />
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() =>
                    onChangeCompact(
                      moveArrayItem(compactProjects, index, index - 1)
                    )
                  }
                  aria-label="Move compact project up"
                  className={cvIconBtnClass}
                >
                  <Icon path={mdiArrowUp} size={0.65} />
                </button>
                <button
                  type="button"
                  disabled={index === compactProjects.length - 1}
                  onClick={() =>
                    onChangeCompact(
                      moveArrayItem(compactProjects, index, index + 1)
                    )
                  }
                  aria-label="Move compact project down"
                  className={cvIconBtnClass}
                >
                  <Icon path={mdiArrowDown} size={0.65} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeCompact(
                      compactProjects.filter((p) => p.id !== item.id)
                    )
                  }
                  aria-label="Remove compact project"
                  className={cvDangerIconBtnClass}
                >
                  <Icon path={mdiTrashCanOutline} size={0.65} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
