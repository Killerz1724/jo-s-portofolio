import freelanceIcon from "@/assets/freelance-icon.png";
import { mdiArrowLeft, mdiArrowRight } from "@mdi/js";
import Icon from "@mdi/react";
import clsxm from "@riverfl0w/clsxm";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import React, { Suspense } from "react";
import ImageLightbox from "../ImageLightbox";
import SkillTag, { coloursTagSelection } from "../SkillTag";

export default function ProjectContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={clsxm(
        "flex flex-col gap-6 sm:gap-8 w-full max-w-4xl mx-auto",
        className
      )}
    >
      {children}
    </article>
  );
}

const BackLink = () => (
  <Link
    href="/dashboard#projects"
    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors self-start py-1.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
  >
    <Icon path={mdiArrowLeft} size={0.8} />
    <span>Back to Projects</span>
  </Link>
);

ProjectContent.BackLink = BackLink;

const Title = ({ children }: { children: React.ReactNode }) => (
  <h1 className="font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-white tracking-tight text-center">
    {children}
  </h1>
);

ProjectContent.Title = Title;

const ProjectImg = ({
  src,
  alt,
}: {
  src?: StaticImageData | string;
  alt: string;
}) => (
  <div className="relative w-full max-w-2xl mx-auto aspect-[16/9] rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-4">
    <Image
      src={src || freelanceIcon}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 672px"
      className="object-contain p-4"
    />
  </div>
);

ProjectContent.ProjectImg = ProjectImg;

const TechStack = ({
  tags,
}: {
  tags: {
    text: string;
    color: (typeof coloursTagSelection)[number];
  }[];
}) => (
  <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm flex flex-wrap gap-2 items-center">
    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
      Tech Stack
    </span>
    <div className="flex flex-wrap gap-2">
      {tags.map((val, i) => (
        <SkillTag key={i} text={val.text} color={val.color} />
      ))}
    </div>
  </div>
);

ProjectContent.TechStack = TechStack;

const Description = ({ children }: { children: React.ReactNode }) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      Description
    </h2>
    <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
      {children}
    </p>
  </section>
);

ProjectContent.Description = Description;

const Achieve = ({ children }: { children: React.ReactNode }) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      Engineering Highlights
    </h2>
    <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
      {children}
    </ul>
  </section>
);

ProjectContent.Achieve = Achieve;

const Features = ({ children }: { children: React.ReactNode }) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      Key Features
    </h2>
    <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
      {children}
    </ul>
  </section>
);

ProjectContent.Features = Features;

const Documentation = ({
  docs,
}: {
  docs: { caption: string; src: string; type: "video" | "image" }[];
}) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      Documentation
    </h2>
    <div
      className={
        docs.length === 1
          ? "grid grid-cols-1 max-w-2xl mx-auto gap-4"
          : "grid grid-cols-1 sm:grid-cols-2 gap-5"
      }
    >
      {docs.map((val, i) => (
        <Suspense
          key={i}
          fallback={
            <div className="w-full aspect-video rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          }
        >
          {val.type === "video" ? (
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black shadow-sm">
              <video
                controls
                autoPlay
                loop
                muted
                playsInline
                className="w-full aspect-video object-contain"
                aria-label={val.caption}
              >
                <source src={val.src} type="video/webm" />
                Your browser does not support the video tag.
              </video>
              <p className="bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
                {val.caption}
              </p>
            </div>
          ) : (
            <ImageLightbox
              src={val.src}
              alt={val.caption}
              caption={val.caption}
              aspectClassName="aspect-[16/10]"
            />
          )}
        </Suspense>
      ))}
    </div>
  </section>
);

ProjectContent.Documentation = Documentation;

const RelatedLinks = ({ children }: { children: React.ReactNode }) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      Related Links
    </h2>
    <div className="flex flex-wrap gap-3">{children}</div>
  </section>
);

ProjectContent.RelatedLinks = RelatedLinks;

const NavigationProject = ({
  prev,
  nextPath,
}: {
  prev?: { name: string; pathName: string };
  nextPath?: { name: string; pathName: string };
}) => {
  const resolveHref = (path: string) =>
    path.startsWith("/") ? path : `/project-details/${path}`;

  return (
    <nav
      aria-label="Project navigation"
      className="mt-4 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between gap-4 w-full"
    >
      {prev ? (
        <Link
          href={resolveHref(prev.pathName)}
          className="group flex flex-col gap-1 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 shadow-sm hover:shadow transition-all duration-200 sm:max-w-[48%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Icon
              path={mdiArrowLeft}
              size={0.65}
              className="group-hover:-translate-x-0.5 transition-transform"
            />
            <span>Previous</span>
          </span>
          <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {prev.name}
          </span>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}
      {nextPath ? (
        <Link
          href={resolveHref(nextPath.pathName)}
          className="group flex flex-col items-start sm:items-end gap-1 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 shadow-sm hover:shadow transition-all duration-200 sm:max-w-[48%] sm:ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Next</span>
            <Icon
              path={mdiArrowRight}
              size={0.65}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </span>
          <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors sm:text-right">
            {nextPath.name}
          </span>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}
    </nav>
  );
};

ProjectContent.NavigationProject = NavigationProject;
