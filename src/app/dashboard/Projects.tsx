import ProjectCard from "@/components/ProjectCard";
import { getProfile, getPublishedProjects } from "@/lib/portfolio-data";
import { mdiFileDocumentMultiple, mdiGithub, mdiOpenInNew } from "@mdi/js";
import Icon from "@mdi/react";

export default async function Projects() {
  const [projects, profile] = await Promise.all([
    getPublishedProjects(),
    getProfile(),
  ]);

  return (
    <section
      id="projects"
      className="flex flex-col items-center gap-4 w-full scroll-mt-24"
    >
      <div className="flex items-center gap-3">
        <h2 className="font-extrabold text-3xl lg:text-4xl text-slate-900 dark:text-white tracking-tight">
          My <span className="text-blue-600 dark:text-blue-400">Projects</span>
        </h2>
        <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
          <Icon path={mdiFileDocumentMultiple} className="size-7 lg:size-8" />
        </span>
      </div>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {projects.map((val) => (
          <ProjectCard
            key={val.slug}
            project={{
              title: val.title,
              thumbnail: val.thumbnailUrl,
              description: val.description,
              techStack: val.techStack,
              relatedLinks: val.relatedLinks,
              liveLink: val.liveLink,
              isLiveAvailable: val.isLiveAvailable,
              pathName: val.slug,
            }}
          />
        ))}
      </div>

      <p className="inline-flex flex-wrap items-center justify-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 mt-4 text-center">
        <span>Want to see more?</span>
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md px-1"
        >
          <Icon path={mdiGithub} size={0.75} />
          <span>Explore on GitHub</span>
          <Icon path={mdiOpenInNew} size={0.65} />
        </a>
      </p>
    </section>
  );
}
