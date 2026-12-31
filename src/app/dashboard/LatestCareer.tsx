import freelanceIcon from "@/assets/freelance-icon.png";
import SkillTag from "@/components/SkillTag";
import { resolveAssetImage } from "@/lib/asset-registry";
import { getPublishedCareers } from "@/lib/portfolio-data";
import { convertMonthDuration } from "@/utils/convertMonthsDuration";
import { mdiArrowRight, mdiBriefcase, mdiCalendarRange } from "@mdi/js";
import Icon from "@mdi/react";
import Image from "next/image";
import Link from "next/link";

const LatestCareer = async () => {
  const careers = await getPublishedCareers();
  const latest = careers[0];
  if (!latest) return null;

  const isCurrent = latest.endDate.trim().toLowerCase() === "present";
  const { month, year } = convertMonthDuration({
    start: latest.startDate,
    end: latest.endDate,
  });

  const durationText =
    year > 0 && month > 0
      ? `${year} yr${year > 1 ? "s" : ""} ${month} mo${month > 1 ? "s" : ""}`
      : year > 0
        ? `${year} yr${year > 1 ? "s" : ""}`
        : `${month} mo${month === 1 ? "" : "s"}`;

  const logoSrc = resolveAssetImage(latest.logoUrl) || freelanceIcon;

  return (
    <section id="latest-career" className="w-full scroll-mt-24">
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-blue-400/70 dark:hover:border-blue-500/60 transition-all duration-300 p-6 sm:p-8 space-y-5">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-blue-400"
        />

        <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {isCurrent ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-emerald-500"
                  />
                  <span>Current Role</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50">
                  <span>Latest Experience</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Icon
                  path={mdiCalendarRange}
                  size={0.65}
                  className="text-slate-400 flex-shrink-0"
                />
                <span className="capitalize">
                  {latest.startDate} &ndash; {latest.endDate}
                </span>
                <span className="text-slate-300 dark:text-slate-600">
                  &bull;
                </span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {durationText}
                </span>
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight leading-tight">
                {latest.title}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs sm:text-sm font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/40">
                <Icon path={mdiBriefcase} size={0.65} />
                <span>{latest.position}</span>
              </span>
            </div>
          </div>

          <div className="h-14 sm:h-16 w-28 sm:w-32 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-2.5 flex items-center justify-center flex-shrink-0">
            <Image
              src={logoSrc}
              alt={latest.logoAlt}
              width={120}
              height={56}
              className="max-h-full w-auto object-contain"
            />
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          {latest.description}
        </p>

        {latest.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
              Key Skills
            </span>
            {latest.tags.map((tag) => (
              <SkillTag key={tag.text} text={tag.text} color={tag.color} />
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href={`/career-details/${latest.slug}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-sm hover:shadow hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <span>View Full Experience</span>
            <Icon path={mdiArrowRight} size={0.85} />
          </Link>
          <Link
            href="/dashboard#career"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl font-semibold text-sm text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span>See All Careers</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestCareer;
