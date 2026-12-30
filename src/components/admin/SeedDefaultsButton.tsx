"use client";

import { seedDefaultsAction } from "@/app/admin/actions";
import {
  mdiAlertCircleOutline,
  mdiCheckCircleOutline,
  mdiDatabasePlusOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export default function SeedDefaultsButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleSeed() {
    setFeedback(null);
    startTransition(async () => {
      const result = await seedDefaultsAction();
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-2.5">
      <button
        type="button"
        disabled={isPending}
        onClick={handleSeed}
        className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <Icon path={mdiDatabasePlusOutline} size={0.85} />
        <span>{isPending ? "Seeding..." : "Seed Missing Defaults"}</span>
      </button>

      {feedback && (
        <p
          role="status"
          className={
            feedback.type === "success"
              ? "inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
              : "inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
          }
        >
          <Icon
            path={
              feedback.type === "success"
                ? mdiCheckCircleOutline
                : mdiAlertCircleOutline
            }
            size={0.7}
          />
          <span>{feedback.text}</span>
        </p>
      )}
    </div>
  );
}
