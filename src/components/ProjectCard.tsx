import SkillTag, { coloursTagSelection } from "@/components/SkillTag";
import {
  mdiAlertCircleOutline,
  mdiArrowRight,
  mdiGithub,
  mdiOpenInNew,
} from "@mdi/js";
import Icon from "@mdi/react";
import Image from "next/image";
import Link from "next/link";

export interface ProjectCardItem {
  title: string;
  thumbnail: string;
  description: string;
  techStack: {
    text: string;
    color: (typeof coloursTagSelection)[number];
  }[];
  relatedLinks?: {
    caption?: string;
    link: string;
  }[];
  liveLink?: string | null;
  isLiveAvailable?: boolean;
  pathName: string;
}

interface ProjectCardProps {
  project: ProjectCardItem;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const normalizedLiveLink = project.liveLink?.trim() || null;
  const isLiveActive =
    Boolean(normalizedLiveLink) && (project.isLiveAvailable ?? true);
  const isLiveOutOfService =
    Boolean(normalizedLiveLink) && project.isLiveAvailable === false;
  const githubLink = project.relatedLinks?.find((item) =>
    item.link.includes("github.com")
  );
  const detailsHref = `/project-details/${project.pathName}`;

  return (
    <article className="group flex flex-col w-full h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1.5 transition-all duration-300 overflow-hidden">
      {/* Clickable Media Preview & Summary Link */}
      <Link
        href={detailsHref}
        className="flex flex-col flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      >
        <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-800/60 overflow-hidden flex items-center justify-center border-b border-slate-100 dark:border-slate-800">
          {isLiveActive && (
            <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/90 text-white shadow-sm backdrop-blur-sm">
              <Icon path={mdiOpenInNew} size={0.55} />
              <span>Live Demo</span>
            </span>
          )}
          {isLiveOutOfService && (
            <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/90 text-white shadow-sm backdrop-blur-sm">
              <Icon path={mdiAlertCircleOutline} size={0.55} />
              <span>Out of Service</span>
            </span>
          )}
          <Image
            alt={`${project.title} thumbnail`}
            src={project.thumbnail}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        <div className="flex flex-col gap-2 px-5 pt-5">
          <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {project.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
            {project.description}
          </p>
        </div>
      </Link>

      {/* Tech Stack & Action Footer */}
      <div className="flex flex-col gap-4 px-5 pb-5 pt-4 mt-auto">
        {project.techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            {project.techStack.map((tech) => (
              <SkillTag key={tech.text} text={tech.text} color={tech.color} />
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isLiveActive && normalizedLiveLink && (
              <a
                href={normalizedLiveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Icon path={mdiOpenInNew} size={0.6} />
                <span>Live</span>
              </a>
            )}
            {isLiveOutOfService && (
              <span
                aria-disabled="true"
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 cursor-not-allowed"
              >
                <Icon path={mdiAlertCircleOutline} size={0.6} />
                <span>Out of Service</span>
              </span>
            )}
            {githubLink && (
              <a
                href={githubLink.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Icon path={mdiGithub} size={0.65} />
                <span>GitHub</span>
              </a>
            )}
          </div>

          <Link
            href={detailsHref}
            className="inline-flex items-center gap-1 min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span>Details</span>
            <Icon
              path={mdiArrowRight}
              size={0.65}
              className="group-hover:translate-x-0.5 transition-transform duration-200"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
