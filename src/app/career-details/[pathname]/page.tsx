import CareerContent from "@/components/careerContentcComp/CareerContent";
import { Careers } from "@/constants/careerdetailsconst";
import { mdiOpenInNew } from "@mdi/js";
import Icon from "@mdi/react";
import { notFound } from "next/navigation";
import { use } from "react";

export default function CareerDetailsPage({
  params,
}: {
  params: Promise<{ pathname: string }>;
}) {
  const { pathname } = use(params);
  const currentIndex = Careers.findIndex((val) => val.pathName === pathname);

  if (currentIndex === -1) {
    notFound();
  }

  const res = Careers[currentIndex];

  return (
    <CareerContent>
      <CareerContent.BackLink />
      <CareerContent.Title>{res.title}</CareerContent.Title>
      <CareerContent.CareerImg src={res.src} alt={res.alt} />

      <div className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <CareerContent.Position>{res.position}</CareerContent.Position>
          <CareerContent.Duration duration={res.duration} />
        </div>
        <CareerContent.SkillTags tags={res.tags} />
      </div>

      <CareerContent.Description>{res.description}</CareerContent.Description>
      <CareerContent.Achieve>
        {res.achivements.map((val, i) => (
          <li key={i}>{val}</li>
        ))}
      </CareerContent.Achieve>

      {res.additionalSection && (
        <CareerContent.AdditionalSection contents={res.additionalSection} />
      )}

      {res.documentations && (
        <CareerContent.Documentation docs={res.documentations} />
      )}

      {res.relatedLinks && (
        <CareerContent.RelatedLinks>
          {res.relatedLinks.map((val, i) => (
            <li key={i} className="space-y-2">
              {val.caption && (
                <span className="font-semibold text-slate-900 dark:text-white">
                  {val.caption}:{" "}
                </span>
              )}
              {val.embededLink ? (
                <div className="pt-1">
                  <iframe
                    src={val.link}
                    height="567"
                    width="504"
                    loading="lazy"
                    className="w-full max-w-[504px] h-[450px] sm:h-[567px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                    allowFullScreen
                    title={val.caption || "Embedded post"}
                  />
                </div>
              ) : (
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 break-all font-medium text-blue-600 dark:text-blue-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                  href={val.link}
                >
                  <span>{val.link}</span>
                  <Icon path={mdiOpenInNew} size={0.65} className="flex-shrink-0" />
                </a>
              )}
            </li>
          ))}
        </CareerContent.RelatedLinks>
      )}

      <CareerContent.NavigationCareer
        prev={
          currentIndex > 0
            ? {
                name: Careers[currentIndex - 1].title,
                pathName: Careers[currentIndex - 1].pathName,
              }
            : undefined
        }
        nextPath={
          currentIndex < Careers.length - 1
            ? {
                name: Careers[currentIndex + 1].title,
                pathName: Careers[currentIndex + 1].pathName,
              }
            : undefined
        }
      />
    </CareerContent>
  );
}

export async function generateStaticParams() {
  return Careers.map((val) => ({ pathname: val.pathName }));
}
