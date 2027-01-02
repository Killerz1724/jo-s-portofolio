import { mdiAlertCircleOutline } from "@mdi/js";
import Icon from "@mdi/react";

interface DbOfflineBannerProps {
  detail?: string;
}

export default function DbOfflineBanner({ detail }: DbOfflineBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-4 text-xs sm:text-sm text-amber-800 dark:text-amber-200"
    >
      <Icon
        path={mdiAlertCircleOutline}
        size={0.9}
        className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
      />
      <div className="space-y-1 min-w-0">
        <p className="font-bold">PostgreSQL is currently offline</p>
        <p>
          You are viewing static fallback data. Start Postgres (
          <code className="font-mono bg-amber-100/80 dark:bg-amber-900/40 px-1 py-0.5 rounded">
            docker compose up -d postgres
          </code>
          ), push the schema (
          <code className="font-mono bg-amber-100/80 dark:bg-amber-900/40 px-1 py-0.5 rounded">
            npm run db:push
          </code>
          ), and seed default content before saving changes.
        </p>
        {detail && (
          <p className="font-mono text-xs break-words rounded-lg bg-amber-100/80 dark:bg-amber-900/40 px-2.5 py-1.5 mt-1">
            Reason: {detail}
          </p>
        )}
      </div>
    </div>
  );
}
