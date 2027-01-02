"use client";

import type { CvOrgEntry } from "@/db/schema";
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

interface CvOrgSectionProps {
  entries: CvOrgEntry[];
  isVisible: boolean;
  onToggleVisible: () => void;
  onChange: (next: CvOrgEntry[]) => void;
}

export default function CvOrgSection({
  entries,
  isVisible,
  onToggleVisible,
  onChange,
}: CvOrgSectionProps) {
  function handleAdd() {
    onChange([
      ...entries,
      {
        id: createClientId("org"),
        organization: "",
        location: "",
        role: "",
        dateRange: "",
        description: "",
        included: true,
        bullets: [
          {
            id: createClientId("org-b"),
            text: "",
            included: true,
          },
        ],
      },
    ]);
  }

  function updateEntry(id: string, patch: Partial<CvOrgEntry>) {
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
                { id: createClientId("org-b"), text: "", included: true },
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
            Organisational Experience
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Student orgs, communities, committees, or leadership roles.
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
            <span>Add Org</span>
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
          No organisational entries yet. Click &ldquo;Add Org&rdquo; to add one.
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
                    {entry.organization.trim() || "Untitled Organisation"}
                  </span>
                </label>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(entries, index, index - 1))}
                    aria-label="Move organisation up"
                    className={cvIconBtnClass}
                  >
                    <Icon path={mdiArrowUp} size={0.65} />
                  </button>
                  <button
                    type="button"
                    disabled={index === entries.length - 1}
                    onClick={() => onChange(moveArrayItem(entries, index, index + 1))}
                    aria-label="Move organisation down"
                    className={cvIconBtnClass}
                  >
                    <Icon path={mdiArrowDown} size={0.65} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(entries.filter((item) => item.id !== entry.id))
                    }
                    aria-label="Remove organisation"
                    className={cvDangerIconBtnClass}
                  >
                    <Icon path={mdiTrashCanOutline} size={0.65} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={cvLabelClass}>Organisation</label>
                  <input
                    type="text"
                    value={entry.organization}
                    onChange={(e) =>
                      updateEntry(entry.id, { organization: e.target.value })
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
                    className={cvInputClass}
                  />
                </div>
                <div>
                  <label className={cvLabelClass}>Role / Title</label>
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
                    placeholder="Mar 2022 - Dec 2023"
                    className={cvInputClass}
                  />
                </div>
              </div>

              <div>
                <label className={cvLabelClass}>Short Context (Gray)</label>
                <textarea
                  rows={2}
                  value={entry.description}
                  onChange={(e) =>
                    updateEntry(entry.id, { description: e.target.value })
                  }
                  className={cvInputClass}
                />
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
