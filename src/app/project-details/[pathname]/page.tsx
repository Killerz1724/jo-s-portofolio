import ProjectContent from "@/components/projectContentComp/ProjectContent";
import { Projects } from "@/constants/projectconstant";
import { mdiGithub, mdiOpenInNew } from "@mdi/js";
import Icon from "@mdi/react";
import { notFound } from "next/navigation";
import { use } from "react";

export default function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ pathname: string }>;
}) {
  const { pathname } = use(params);

  const projectIndex = Projects.findIndex((val) => val.pathName === pathname);

  if (projectIndex === -1) {
    notFound();
  }

  const project = Projects[projectIndex];

  return (
    <ProjectContent>
      <ProjectContent.BackLink />
      <ProjectContent.Title>{project.title}</ProjectContent.Title>
      <ProjectContent.ProjectImg
        alt={`${project.title} thumbnail`}
        src={project.thumbnail}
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
        {project.achieve.map((val, i) => (
          <li key={i}>{val}</li>
        ))}
      </ProjectContent.Achieve>
      <ProjectContent.Documentation docs={project.documentation} />
      {project.relatedLinks && project.relatedLinks.length > 0 && (
        <ProjectContent.RelatedLinks>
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
                name: Projects[projectIndex - 1].title,
                pathName: Projects[projectIndex - 1].pathName,
              }
            : undefined
        }
        nextPath={
          projectIndex < Projects.length - 1
            ? {
                name: Projects[projectIndex + 1].title,
                pathName: Projects[projectIndex + 1].pathName,
              }
            : undefined
        }
      />
    </ProjectContent>
  );
}

export async function generateStaticParams() {
  return Projects.map((val) => ({ pathname: val.pathName }));
}
