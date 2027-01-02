"use client";

import type {
  CvCertificationEntry,
  CvCustomOtherRow,
  SkillCategoryRecord,
} from "@/db/schema";
import { createClientId, moveArrayItem } from "@/lib/cv-helpers";
import {
  mdiArrowDown,
  mdiArrowLeft,
  mdiArrowRight,
  mdiArrowUp,
  mdiCheck,
  mdiClose,
  mdiPlus,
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

interface CvSkillsSectionProps {
  hardSkills: string[];
  certifications: CvCertificationEntry[];
  customOtherRows: CvCustomOtherRow[];
  portfolioSkillCategories: SkillCategoryRecord[];
  isVisible: boolean;
  onToggleVisible: () => void;
  onChangeHardSkills: (next: string[]) => void;
  onChangeCertifications: (next: CvCertificationEntry[]) => void;
  onChangeCustomRows: (next: CvCustomOtherRow[]) => void;
}

export default function CvSkillsSection({
  hardSkills,
  certifications,
  customOtherRows,
  portfolioSkillCategories,
  isVisible,
  onToggleVisible,
  onChangeHardSkills,
  onChangeCertifications,
  onChangeCustomRows,
}: CvSkillsSectionProps) {
  const [customSkillInput, setCustomSkillInput] = useState("");
  const selectedLower = new Set(hardSkills.map((s) => s.trim().toLowerCase()));

  function toggleSkill(name: string) {
    const normalized = name.trim().toLowerCase();
    if (selectedLower.has(normalized)) {
      onChangeHardSkills(
        hardSkills.filter((s) => s.trim().toLowerCase() !== normalized)
      );
    } else {
      onChangeHardSkills([...hardSkills, name.trim()]);
    }
  }

  function handleSelectAll() {
    const all = portfolioSkillCategories.flatMap((cat) =>
      cat.skills.map((skill) => skill.name.trim())
    );
    onChangeHardSkills(Array.from(new Set(all.filter(Boolean))));
  }

  function handleSelectPrimary() {
    const primary = portfolioSkillCategories.flatMap((cat) =>
      cat.skills.filter((s) => s.isPrimary).map((skill) => skill.name.trim())
    );
    onChangeHardSkills(Array.from(new Set(primary.filter(Boolean))));
  }

  function handleAddCustomSkill() {
    const value = customSkillInput.trim();
    if (!value) return;
    if (!selectedLower.has(value.toLowerCase())) {
      onChangeHardSkills([...hardSkills, value]);
    }
    setCustomSkillInput("");
  }

  function handleAddCertification() {
    onChangeCertifications([
      ...certifications,
      {
        id: createClientId("cert"),
        title: "",
        issuer: "",
        year: "",
        included: true,
      },
    ]);
  }

  function handleAddCustomRow() {
    onChangeCustomRows([
      ...customOtherRows,
      {
        id: createClientId("other"),
        label: "",
        content: "",
        included: true,
      },
    ]);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Skills, Achievements &amp; Other Experience
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select skills from your portfolio, manage certifications, or add
            extra labeled lines.
          </p>
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={onToggleVisible}
            className="rounded border-slate-300"
          />
          Show section
        </label>
      </div>

      {/* Selected Hard Skills Order */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={cvLabelClass}>
            Selected Hard Skills ({hardSkills.length})
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleSelectPrimary}
              className={cvSubtleBtnClass}
            >
              Primary Only
            </button>
            <button
              type="button"
              onClick={handleSelectAll}
              className={cvSubtleBtnClass}
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => onChangeHardSkills([])}
              className={cvSubtleBtnClass}
            >
              Clear
            </button>
          </div>
        </div>

        {hardSkills.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            {hardSkills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() =>
                    onChangeHardSkills(
                      moveArrayItem(hardSkills, index, index - 1)
                    )
                  }
                  aria-label={`Move ${skill} left`}
                  className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                >
                  <Icon path={mdiArrowLeft} size={0.5} />
                </button>
                <button
                  type="button"
                  disabled={index === hardSkills.length - 1}
                  onClick={() =>
                    onChangeHardSkills(
                      moveArrayItem(hardSkills, index, index + 1)
                    )
                  }
                  aria-label={`Move ${skill} right`}
                  className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                >
                  <Icon path={mdiArrowRight} size={0.5} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeHardSkills(
                      hardSkills.filter((_, idx) => idx !== index)
                    )
                  }
                  aria-label={`Remove ${skill}`}
                  className="p-0.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                >
                  <Icon path={mdiClose} size={0.5} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
            No skills selected yet. Pick from your portfolio below or add a
            custom skill.
          </p>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={customSkillInput}
            onChange={(e) => setCustomSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCustomSkill();
              }
            }}
            placeholder="Add custom skill (e.g. Kubernetes, GraphQL)..."
            className={cvInputClass}
          />
          <button
            type="button"
            onClick={handleAddCustomSkill}
            className={cvActionChipClass}
          >
            <Icon path={mdiPlus} size={0.65} />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Portfolio Skill Categories Picker */}
      {portfolioSkillCategories.length > 0 && (
        <div className="rounded-xl border border-blue-200/70 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/25 p-3.5 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            Pick from Portfolio Skills
          </p>
          {portfolioSkillCategories.map((category) => (
            <div key={category.id} className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {category.title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {category.skills.map((skill) => {
                  const isActive = selectedLower.has(
                    skill.name.trim().toLowerCase()
                  );
                  return (
                    <button
                      key={`${category.id}-${skill.name}`}
                      type="button"
                      onClick={() => toggleSkill(skill.name)}
                      className={clsx(
                        "inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                        isActive
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400"
                      )}
                    >
                      <Icon path={isActive ? mdiCheck : mdiPlus} size={0.55} />
                      <span>{skill.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Certifications
          </h4>
          <button
            type="button"
            onClick={handleAddCertification}
            className={cvActionChipClass}
          >
            <Icon path={mdiPlus} size={0.65} />
            <span>Add Certification</span>
          </button>
        </div>

        <div className="space-y-2">
          {certifications.map((cert, index) => (
            <div
              key={cert.id}
              className="grid grid-cols-1 sm:grid-cols-[auto_minmax(0,2fr)_minmax(0,1.2fr)_80px_auto] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5"
            >
              <input
                type="checkbox"
                checked={cert.included}
                onChange={(e) =>
                  onChangeCertifications(
                    certifications.map((c) =>
                      c.id === cert.id ? { ...c, included: e.target.checked } : c
                    )
                  )
                }
                aria-label={`Include ${cert.title || "certification"}`}
                className="rounded border-slate-300"
              />
              <input
                type="text"
                value={cert.title}
                onChange={(e) =>
                  onChangeCertifications(
                    certifications.map((c) =>
                      c.id === cert.id ? { ...c, title: e.target.value } : c
                    )
                  )
                }
                placeholder="Certificate title"
                className={cvInputClass}
              />
              <input
                type="text"
                value={cert.issuer}
                onChange={(e) =>
                  onChangeCertifications(
                    certifications.map((c) =>
                      c.id === cert.id ? { ...c, issuer: e.target.value } : c
                    )
                  )
                }
                placeholder="Issuer"
                className={cvInputClass}
              />
              <input
                type="text"
                value={cert.year}
                onChange={(e) =>
                  onChangeCertifications(
                    certifications.map((c) =>
                      c.id === cert.id ? { ...c, year: e.target.value } : c
                    )
                  )
                }
                placeholder="2024"
                className={cvInputClass}
              />
              <div className="flex items-center gap-1 justify-end">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() =>
                    onChangeCertifications(
                      moveArrayItem(certifications, index, index - 1)
                    )
                  }
                  aria-label="Move certification up"
                  className={cvIconBtnClass}
                >
                  <Icon path={mdiArrowUp} size={0.65} />
                </button>
                <button
                  type="button"
                  disabled={index === certifications.length - 1}
                  onClick={() =>
                    onChangeCertifications(
                      moveArrayItem(certifications, index, index + 1)
                    )
                  }
                  aria-label="Move certification down"
                  className={cvIconBtnClass}
                >
                  <Icon path={mdiArrowDown} size={0.65} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeCertifications(
                      certifications.filter((c) => c.id !== cert.id)
                    )
                  }
                  aria-label="Remove certification"
                  className={cvDangerIconBtnClass}
                >
                  <Icon path={mdiTrashCanOutline} size={0.65} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Extra Labeled Rows */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Extra Bullets (Optional)
          </h4>
          <button
            type="button"
            onClick={handleAddCustomRow}
            className={cvSubtleBtnClass}
          >
            <Icon path={mdiPlus} size={0.65} />
            <span>Add Row</span>
          </button>
        </div>

        {customOtherRows.length > 0 && (
          <div className="space-y-2">
            {customOtherRows.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap sm:flex-nowrap items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-2.5"
              >
                <input
                  type="checkbox"
                  checked={row.included}
                  onChange={(e) =>
                    onChangeCustomRows(
                      customOtherRows.map((r) =>
                        r.id === row.id
                          ? { ...r, included: e.target.checked }
                          : r
                      )
                    )
                  }
                  aria-label={`Include ${row.label || "row"}`}
                  className="mt-2.5 rounded border-slate-300"
                />
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) =>
                    onChangeCustomRows(
                      customOtherRows.map((r) =>
                        r.id === row.id ? { ...r, label: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Label (e.g. Languages)"
                  className="w-full sm:w-40 px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={row.content}
                  onChange={(e) =>
                    onChangeCustomRows(
                      customOtherRows.map((r) =>
                        r.id === row.id ? { ...r, content: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Indonesian (Native), English (Fluent)"
                  className={cvInputClass}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeCustomRows(
                      customOtherRows.filter((r) => r.id !== row.id)
                    )
                  }
                  aria-label="Remove row"
                  className={cvDangerIconBtnClass}
                >
                  <Icon path={mdiTrashCanOutline} size={0.65} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
