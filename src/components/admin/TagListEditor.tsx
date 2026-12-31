"use client";

import SkillTag from "@/components/SkillTag";
import type { SkillTagItem, TagColor } from "@/db/schema";
import { TAG_COLORS } from "@/lib/admin-schemas";
import { mdiPlus, mdiTrashCanOutline } from "@mdi/js";
import Icon from "@mdi/react";

interface TagListEditorProps {
  label: string;
  tags: SkillTagItem[];
  onChange: (next: SkillTagItem[]) => void;
}

export default function TagListEditor({
  label,
  tags,
  onChange,
}: TagListEditorProps) {
  function handleUpdate(index: number, patch: Partial<SkillTagItem>) {
    onChange(tags.map((tag, i) => (i === index ? { ...tag, ...patch } : tag)));
  }

  function handleRemove(index: number) {
    onChange(tags.filter((_, i) => i !== index));
  }

  function handleAdd() {
    onChange([...tags, { text: "", color: "darkBlue" }]);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-950 border border-blue-200 dark:border-blue-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Icon path={mdiPlus} size={0.65} />
          <span>Add Tag</span>
        </button>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags
            .filter((t) => t.text.trim())
            .map((t, i) => (
              <SkillTag key={`${t.text}-${i}`} text={t.text} color={t.color} />
            ))}
        </div>
      )}

      {tags.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
          No tags added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {tags.map((tag, index) => (
            <div key={index} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <input
                type="text"
                value={tag.text}
                onChange={(e) => handleUpdate(index, { text: e.target.value })}
                placeholder="Tag name (e.g. TypeScript)"
                className="flex-1 min-w-[140px] px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={tag.color}
                onChange={(e) =>
                  handleUpdate(index, { color: e.target.value as TagColor })
                }
                aria-label={`Color for tag ${index + 1}`}
                className="px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {TAG_COLORS.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={`Remove tag ${index + 1}`}
                className="size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <Icon path={mdiTrashCanOutline} size={0.75} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
