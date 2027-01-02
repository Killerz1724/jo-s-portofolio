"use client";

import type { CvEducationEntry } from "@/db/schema";
import { createClientId, moveArrayItem } from "@/lib/cv-helpers";
import {
  mdiArrowDown,
  mdiArrowUp,
  mdiPlus,
  mdiTrashCanOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import React from "react";
import {
  cvActionChipClass,
  cvDangerIconBtnClass,
  cvIconBtnClass,
  cvInputClass,
  cvLabelClass,
} from "./cv-styles";

interface CvEducationSectionProps {
  entries: CvEducationEntry[];
  isVisible: boolean;
  onToggleVisible: () => void;
  onChange: (next: CvEducationEntry[]) => void;
}

export default function CvEducationSection({
  entries,
  isVisible,
  onToggleVisible,
  onChange,
}: CvEducationSectionProps) {
  function handleAdd() {
    onChange([
      ...entries,
      {
        id: createClientId("edu"),
        institution: "",
        location: "",
        degree: "",
        dateRange: "",
        included: true,
        bullets: [
          {
            id: createClientId("edu-b"),
            text: "",
            included: true,
          },
        ],
      },
    ]);
  }

  function updateEntry(id: string, patch: Partial<CvEducationEntry>) {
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
      entries.map((entry) => {
        if (entry.id !== entryId) return entry;
        return {
          ...entry,
          bullets: entry.bullets.map((b) =>
            b.id === bulletId ? { ...b, ...patch } : b
          ),
        };
      })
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
                { id: createClientId("edu-b"), text: "", included: true },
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
            Education Level
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Degrees, GPA, thesis project, and academic highlights.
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
          <button type="button" onClick={handleAdd} className={cvActionChipClass}>
            <Icon path={mdiPlus} size={0.65} />
            <span>Add Education</span>
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
          No education entries yet. Click &ldquo;Add Education&rdquo; to start.
        </p>
      ) : (
        <div className="space-y-4">
          {entries.map((entry, index) => (
            <div
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={entry.included}
                    onChange={(e) =>
                      updateEntry(entry.id, { included: e.target.checked })
                    }
                    className="rounded border-slate-300"
                  />
                  <span className="truncate">
                    {entry.institution.trim() || "Untitled Institution"}
                  </span>
                </label>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(entries, index, index - 1))}
                    aria-label="Move education up"
                    className={cvIconBtnClass}
                  >
                    <Icon path={mdiArrowUp} size={0.65} />
                  </button>
                  <button
                    type="button"
                    disabled={index === entries.length - 1}
                    onClick={() => onChange(moveArrayItem(entries, index, index + 1))}
                    aria-label="Move education down"
                    className={cvIconBtnClass}
                  >
                    <Icon path={mdiArrowDown} size={0.65} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(entries.filter((item) => item.id !== entry.id))
                    }
                    aria-label="Remove education"
                    className={cvDangerIconBtnClass}
                  >
                    <Icon path={mdiTrashCanOutline} size={0.65} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={cvLabelClass}>Institution</label>
                  <input
                    type="text"
                    value={entry.institution}
                    onChange={(e) =>
                      updateEntry(entry.id, { institution: e.target.value })
                    }
                    className={cvInputClass}
                  />
                </div>
                <div>
                  <label className={cvLabelClass}>Location</label>
                  <input
                    type="text"
                    value={entry.location}
                    onChange={(e) =>
                      updateEntry(entry.id, { location: e.target.value })
                    }
                    placeholder="Surabaya"
                    className={cvInputClass}
                  />
                </div>
                <div>
                  <label className={cvLabelClass}>Degree &amp; GPA</label>
                  <input
                    type="text"
                    value={entry.degree}
                    onChange={(e) =>
                      updateEntry(entry.id, { degree: e.target.value })
                    }
                    placeholder="Bachelor of ..., 3.47/4.00"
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
                    placeholder="Sep 2020 - Sep 2024"
                    className={cvInputClass}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                <div className="flex items-center justify-between">
                  <span className={cvLabelClass}>Bullet Points</span>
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
          ))}
        </div>
      )}
    </div>
  );
}
