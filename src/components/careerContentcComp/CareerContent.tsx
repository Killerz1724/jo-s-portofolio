import freelanceIcon from "@/assets/freelance-icon.png";
import { AddtionalSection } from "@/constants/careerdetailsconst";
import { convertMonthDuration } from "@/utils/convertMonthsDuration";
import {
  mdiArrowLeft,
  mdiArrowRight,
  mdiCalendarRange,
  mdiFilePdfBox,
  mdiOpenInNew,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsxm from "@riverfl0w/clsxm";
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import React from "react";
import ImageLightbox from "../ImageLightbox";
import SkillTag, { coloursTagSelection } from "../SkillTag";

export default function CareerContent({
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
    href="/dashboard#career"
    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors self-start py-1.5 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
  >
    <Icon path={mdiArrowLeft} size={0.8} />
    <span>Back to Careers</span>
  </Link>
);

CareerContent.BackLink = BackLink;

const Title = ({ children }: { children: React.ReactNode }) => (
  <h1 className="font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-white tracking-tight text-center">
    {children}
  </h1>
);

CareerContent.Title = Title;

const CareerImg = ({
  src,
  alt,
}: {
  src?: StaticImageData | string;
  alt: string;
}) => (
  <div className="w-full max-w-md mx-auto h-40 sm:h-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex items-center justify-center">
    <Image
      src={src || freelanceIcon}
      alt={alt}
      width={280}
      height={140}
      className="max-h-full w-auto object-contain"
    />
  </div>
);

CareerContent.CareerImg = CareerImg;

const Position = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center gap-2">
    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
      Position
    </span>
    <span className="inline-flex items-center px-3 py-1 rounded-md text-xs sm:text-sm font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/40">
      {children}
    </span>
  </div>
);

CareerContent.Position = Position;

const Duration = ({
  duration,
}: {
  duration: { start: string; end: string };
}) => {
  const { month, year } = convertMonthDuration({
    start: duration.start,
    end: duration.end,
  });

  const durationText =
    year > 0 && month > 0
      ? `${year} yr${year > 1 ? "s" : ""} ${month} mo${month > 1 ? "s" : ""}`
      : year > 0
        ? `${year} yr${year > 1 ? "s" : ""}`
        : `${month} mo${month === 1 ? "" : "s"}`;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
      <Icon
        path={mdiCalendarRange}
        size={0.75}
        className="text-slate-400 flex-shrink-0"
      />
      <span className="capitalize">
        {duration.start} – {duration.end}
      </span>
      <span className="text-slate-300 dark:text-slate-600">&bull;</span>
      <span className="font-semibold text-slate-700 dark:text-slate-200">
        {durationText}
      </span>
    </div>
  );
};

CareerContent.Duration = Duration;

const Tags = ({
  tags,
}: {
  tags: {
    text: string;
    color: (typeof coloursTagSelection)[number];
  }[];
}) => (
  <div className="flex flex-wrap w-full gap-2 items-center pt-3 border-t border-slate-100 dark:border-slate-800">
    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
      Related Skills
    </span>
    <div className="flex flex-wrap gap-2">
      {tags.map((val, i) => (
        <SkillTag key={i} text={val.text} color={val.color} />
      ))}
    </div>
  </div>
);

CareerContent.SkillTags = Tags;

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

CareerContent.Description = Description;

const Achieve = ({ children }: { children: React.ReactNode }) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      What I Have Achieved
    </h2>
    <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
      {children}
    </ul>
  </section>
);

CareerContent.Achieve = Achieve;

function resolveCareerDocType(doc: {
  link: string;
  type?: "image" | "pdf";
}): "image" | "pdf" {
  if (doc.type === "pdf" || doc.type === "image") {
    return doc.type;
  }
  return /\.pdf(\?.*|#.*)?$/i.test(doc.link) ? "pdf" : "image";
}

const Documentation = ({
  docs,
}: {
  docs: { caption: string; link: string; type?: "image" | "pdf" }[];
}) => {
  const isSinglePdf =
    docs.length === 1 && resolveCareerDocType(docs[0]) === "pdf";

  return (
    <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
        Documentation
      </h2>
      <div
        className={
          isSinglePdf
            ? "grid grid-cols-1 max-w-2xl mx-auto gap-4"
            : docs.length === 1
              ? "grid grid-cols-1 max-w-xl mx-auto gap-4"
              : "grid grid-cols-1 sm:grid-cols-2 gap-5"
        }
      >
        {docs.map((val, i) => {
          const docType = resolveCareerDocType(val);
          if (docType === "pdf") {
            return (
              <div
                key={i}
                className="flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80 shadow-sm"
              >
                <div
                  className={
                    isSinglePdf
                      ? "relative w-full aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800/80"
                      : "relative w-full aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800/80"
                  }
                >
                  <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-600/90 text-white shadow-sm backdrop-blur-sm">
                    <Icon path={mdiFilePdfBox} size={0.55} />
                    <span>PDF</span>
                  </span>
                  <iframe
                    src={`${val.link}#toolbar=0&navpanes=0&view=FitH`}
                    title={val.caption}
                    loading="lazy"
                    className="w-full h-full border-0 bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      path={mdiFilePdfBox}
                      size={0.85}
                      className="text-rose-600 dark:text-rose-400 flex-shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                      {val.caption}
                    </span>
                  </div>
                  <a
                    href={val.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-950 border border-blue-200 dark:border-blue-900/60 whitespace-nowrap flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <span>Open PDF</span>
                    <Icon path={mdiOpenInNew} size={0.6} />
                  </a>
                </div>
              </div>
            );
          }

          return (
            <ImageLightbox
              key={i}
              src={val.link}
              alt={val.caption}
              caption={val.caption}
              aspectClassName="aspect-[16/10]"
            />
          );
        })}
      </div>
    </section>
  );
};

CareerContent.Documentation = Documentation;

const RelatedLinks = ({ children }: { children: React.ReactNode }) => (
  <section className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
      Related Links
    </h2>
    <ul className="list-disc pl-5 space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300">
      {children}
    </ul>
  </section>
);

CareerContent.RelatedLinks = RelatedLinks;

const AdditionalSection = ({ contents }: { contents: AddtionalSection }) => (
  <>
    {contents.map((sect, i) => (
      <section
        key={i}
        className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4"
      >
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          {sect.titleSection}
        </h2>
        <ul className="list-disc pl-5 space-y-2.5 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {sect.content.map((val, idx) => (
            <li key={idx}>{val}</li>
          ))}
        </ul>
      </section>
    ))}
  </>
);

CareerContent.AdditionalSection = AdditionalSection;

const NavigationCareer = ({
  prev,
  nextPath,
}: {
  prev?: { name: string; pathName: string };
  nextPath?: { name: string; pathName: string };
}) => {
  const resolveHref = (path: string) =>
    path.startsWith("/") ? path : `/career-details/${path}`;

  return (
    <nav
      aria-label="Career navigation"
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

CareerContent.NavigationCareer = NavigationCareer;
