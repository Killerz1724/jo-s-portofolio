import ProjectContent from "@/components/projectContentComp/ProjectContent";
import { getPublishedProjects } from "@/lib/portfolio-data";
import { mdiAlertCircleOutline, mdiGithub, mdiOpenInNew } from "@mdi/js";
import Icon from "@mdi/react";
import { notFound } from "next/navigation";

export const revalidate = 60;
export const dynamicParams = true;

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ pathname: string }>;
}) {
  const { pathname } = await params;
  const projects = await getPublishedProjects();
  const projectIndex = projects.findIndex((val) => val.slug === pathname);

  if (projectIndex === -1) {
    notFound();
  }

  const project = projects[projectIndex];
  const normalizedLiveLink = project.liveLink?.trim() || null;
  const isLiveActive =
    Boolean(normalizedLiveLink) && (project.isLiveAvailable ?? true);
  const isLiveOutOfService =
    Boolean(normalizedLiveLink) && project.isLiveAvailable === false;
  const hasLinksSection =
    Boolean(normalizedLiveLink) || project.relatedLinks.length > 0;

  return (
    <ProjectContent>
      <ProjectContent.BackLink />
      <ProjectContent.Title>{project.title}</ProjectContent.Title>
      <ProjectContent.ProjectImg
        alt={`${project.title} thumbnail`}
        src={project.thumbnailUrl}
      />
      <ProjectContent.TechStack tags={project.techStack} />
      <ProjectContent.Description>
        {project.description}
      </ProjectContent.Description>
      <ProjectContent.Features>
        {project.features.map((val, i) => (
          <li key={i}>{val}</li>
        ))}
      </ProjectContent.Features>
      <ProjectContent.Achieve>
        {project.highlights.map((val, i) => (
          <li key={i}>{val}</li>
        ))}
      </ProjectContent.Achieve>
      <ProjectContent.Documentation docs={project.documentation} />
      {hasLinksSection && (
        <ProjectContent.RelatedLinks>
          {isLiveActive && normalizedLiveLink && (
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={normalizedLiveLink}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <Icon path={mdiOpenInNew} size={0.85} />
              <span>Live Demo</span>
            </a>
          )}
          {isLiveOutOfService && (
            <span
              aria-disabled="true"
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60 cursor-not-allowed"
            >
              <Icon path={mdiAlertCircleOutline} size={0.85} />
              <span>Live Demo &mdash; Out of Service</span>
            </span>
          )}
          {project.relatedLinks.map((val, i) => {
            const isGithub = val.link.includes("github.com");
            return (
              <a
                key={i}
                target="_blank"
                rel="noopener noreferrer"
                href={val.link}
                className={
                  isGithub
                    ? "inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    : "inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                }
              >
                <Icon path={isGithub ? mdiGithub : mdiOpenInNew} size={0.85} />
                <span>{val.caption || (isGithub ? "GitHub" : "Open Link")}</span>
              </a>
            );
          })}
        </ProjectContent.RelatedLinks>
      )}
      <ProjectContent.NavigationProject
        prev={
          projectIndex > 0
            ? {
                name: projects[projectIndex - 1].title,
                pathName: projects[projectIndex - 1].slug,
              }
            : undefined
        }
        nextPath={
          projectIndex < projects.length - 1
            ? {
                name: projects[projectIndex + 1].title,
                pathName: projects[projectIndex + 1].slug,
              }
            : undefined
        }
      />
    </ProjectContent>
  );
}

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((val) => ({ pathname: val.slug }));
}
