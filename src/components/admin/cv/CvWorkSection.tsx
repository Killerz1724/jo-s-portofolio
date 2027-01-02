"use client";

import type { CareerRecord, CvWorkEntry } from "@/db/schema";
import {
  careerToCvWorkEntry,
  createClientId,
  moveArrayItem,
} from "@/lib/cv-helpers";
import {
  mdiArrowDown,
  mdiArrowUp,
  mdiCheck,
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

interface CvWorkSectionProps {
  entries: CvWorkEntry[];
  portfolioCareers: CareerRecord[];
  isVisible: boolean;
  onToggleVisible: () => void;
  onChange: (next: CvWorkEntry[]) => void;
}

export default function CvWorkSection({
  entries,
  portfolioCareers,
  isVisible,
  onToggleVisible,
  onChange,
}: CvWorkSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    entries[0]?.id ?? null
  );

  function togglePortfolioCareer(career: CareerRecord) {
    const existingIndex = entries.findIndex(
      (entry) => entry.sourceCareerSlug === career.slug
    );
    if (existingIndex >= 0) {
      const target = entries[existingIndex];
      onChange(
        entries.map((entry, idx) =>
          idx === existingIndex ? { ...entry, included: !entry.included } : entry
        )
      );
      if (!target.included) {
        setExpandedId(target.id);
      }
      return;
    }

    const mapped = careerToCvWorkEntry(career);
    onChange([...entries, mapped]);
    setExpandedId(mapped.id);
  }

  function handleSyncEntry(entry: CvWorkEntry) {
    if (!entry.sourceCareerSlug) return;
    const career = portfolioCareers.find(
      (c) => c.slug === entry.sourceCareerSlug
    );
    if (!career) return;
    const synced = careerToCvWorkEntry(career, entry);
    onChange(entries.map((item) => (item.id === entry.id ? synced : item)));
  }

  function handleAddCustom() {
    const created: CvWorkEntry = {
      id: createClientId("work-custom"),
      sourceCareerSlug: null,
      organization: "",
      location: "",
      role: "",
      dateRange: "",
      description: "",
      included: true,
      bullets: [{ id: createClientId("work-b"), text: "", included: true }],
    };
    onChange([...entries, created]);
    setExpandedId(created.id);
  }

  function updateEntry(id: string, patch: Partial<CvWorkEntry>) {
    onChange(
      entries.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry
      )
    );
  }

  function updateBullet(
    entryId: string,
    bulletId: string,
    patch: { text?: string; included?: boolean }
  ) {
    onChange(
      entries.map((entry) =>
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

  function addBullet(entryId: string) {
    onChange(
      entries.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              bullets: [
                ...entry.bullets,
                { id: createClientId("work-b"), text: "", included: true },
              ],
            }
          : entry
      )
    );
  }

  function removeBullet(entryId: string, bulletId: string) {
    onChange(
      entries.map((entry) =>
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Work Experiences
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pick careers from your portfolio and toggle or tailor individual
            bullets without altering your live site.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={onToggleVisible}
              className="rounded border-slate-300"
            />
            Show section
          </label>
          <button
            type="button"
            onClick={handleAddCustom}
            className={cvActionChipClass}
          >
            <Icon path={mdiPlus} size={0.65} />
            <span>Add Custom</span>
          </button>
        </div>
      </div>

      {/* Portfolio Careers Picker Tray */}
      {portfolioCareers.length > 0 && (
        <div className="rounded-xl border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/25 p-3.5 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            Pick from Portfolio Careers
          </p>
          <div className="flex flex-wrap gap-2">
            {portfolioCareers.map((career) => {
              const linked = entries.find(
                (entry) => entry.sourceCareerSlug === career.slug
              );
              const isIncluded = Boolean(linked?.included);

              return (
                <button
                  key={career.id}
                  type="button"
                  onClick={() => togglePortfolioCareer(career)}
                  className={clsx(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                    isIncluded
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                  )}
                >
                  <Icon path={isIncluded ? mdiCheck : mdiPlus} size={0.6} />
                  <span>{career.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Ordered Accordion Entries */}
      {entries.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
          No work entries in this CV yet. Pick from your portfolio above or add
          a custom experience.
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, index) => {
            const isExpanded = expandedId === entry.id;
            const activeBulletCount = entry.bullets.filter(
              (b) => b.included && b.text.trim()
            ).length;
            const linkedCareer = entry.sourceCareerSlug
              ? portfolioCareers.find((c) => c.slug === entry.sourceCareerSlug)
              : undefined;

            return (
              <div
                key={entry.id}
                className={clsx(
                  "rounded-xl border transition-colors overflow-hidden",
                  entry.included
                    ? "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
                    : "border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/20 dark:bg-slate-900/40 opacity-75"
                )}
              >
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={entry.included}
                      onChange={(e) =>
                        updateEntry(entry.id, { included: e.target.checked })
                      }
                      aria-label={`Include ${entry.organization || "work entry"}`}
                      className="rounded border-slate-300 flex-shrink-0"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : entry.id)
                      }
                      className="flex flex-col items-start min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 w-full">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {entry.organization.trim() || "Untitled Experience"}
                        </span>
                        {linkedCareer && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                            Portfolio
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate w-full">
                        {entry.role || "No role"} &bull;{" "}
                        {entry.dateRange || "No dates"} &bull;{" "}
                        {activeBulletCount} bullets
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() =>
                        onChange(moveArrayItem(entries, index, index - 1))
                      }
                      aria-label="Move experience up"
                      className={cvIconBtnClass}
                    >
                      <Icon path={mdiArrowUp} size={0.65} />
                    </button>
                    <button
                      type="button"
                      disabled={index === entries.length - 1}
                      onClick={() =>
                        onChange(moveArrayItem(entries, index, index + 1))
                      }
                      aria-label="Move experience down"
                      className={cvIconBtnClass}
                    >
                      <Icon path={mdiArrowDown} size={0.65} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : entry.id)
                      }
                      aria-label={isExpanded ? "Collapse entry" : "Expand entry"}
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
                        onChange(entries.filter((item) => item.id !== entry.id))
                      }
                      aria-label="Remove experience"
                      className={cvDangerIconBtnClass}
                    >
                      <Icon path={mdiTrashCanOutline} size={0.65} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 space-y-3 bg-white/70 dark:bg-slate-900/40">
                    {linkedCareer && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleSyncEntry(entry)}
                          className={cvSubtleBtnClass}
                        >
                          <Icon path={mdiSync} size={0.65} />
                          <span>Sync from Portfolio</span>
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={cvLabelClass}>
                          Organization / Title
                        </label>
                        <input
                          type="text"
                          value={entry.organization}
                          onChange={(e) =>
                            updateEntry(entry.id, {
                              organization: e.target.value,
                            })
                          }
                          className={cvInputClass}
                        />
                      </div>
                      <div>
                        <label className={cvLabelClass}>Location (Gray)</label>
                        <input
                          type="text"
                          value={entry.location}
                          onChange={(e) =>
                            updateEntry(entry.id, { location: e.target.value })
                          }
                          placeholder="Jakarta(on-site) or Remote"
                          className={cvInputClass}
                        />
                      </div>
                      <div>
                        <label className={cvLabelClass}>
                          Role / Position (Italic)
                        </label>
                        <input
                          type="text"
                          value={entry.role}
                          onChange={(e) =>
                            updateEntry(entry.id, { role: e.target.value })
                          }
                          className={cvInputClass}
                        />
                      </div>
                      <div>
                        <label className={cvLabelClass}>Date Range</label>
                        <input
                          type="text"
                          value={entry.dateRange}
                          onChange={(e) =>
                            updateEntry(entry.id, { dateRange: e.target.value })
                          }
                          placeholder="Feb 2025 - July 2025"
                          className={cvInputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={cvLabelClass}>
                        Short Description (Gray)
                      </label>
                      <textarea
                        rows={3}
                        value={entry.description}
                        onChange={(e) =>
                          updateEntry(entry.id, { description: e.target.value })
                        }
                        className={cvInputClass}
                      />
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className={cvLabelClass}>
                          Bullets (check to show in CV)
                        </span>
                        <button
                          type="button"
                          onClick={() => addBullet(entry.id)}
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
                              updateBullet(entry.id, bullet.id, {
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
                              updateBullet(entry.id, bullet.id, {
                                text: e.target.value,
                              })
                            }
                            className={cvInputClass}
                          />
                          <button
                            type="button"
                            onClick={() => removeBullet(entry.id, bullet.id)}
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
  );
}
