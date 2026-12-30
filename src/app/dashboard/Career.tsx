import CareerCard from "@/components/CareerCard";
import { resolveAssetImage } from "@/lib/asset-registry";
import { getPublishedCareers } from "@/lib/portfolio-data";
import { mdiBriefcase } from "@mdi/js";
import Icon from "@mdi/react";

const Career = async () => {
  const careers = await getPublishedCareers();

  return (
    <section
      id="career"
      className="flex flex-col items-center gap-4 w-full scroll-mt-24"
    >
      <div className="flex items-center gap-3">
        <h2 className="font-extrabold text-3xl lg:text-4xl text-slate-900 dark:text-white tracking-tight">
          My <span className="text-blue-600 dark:text-blue-400">Careers</span>
        </h2>
        <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
          <Icon path={mdiBriefcase} className="size-7 lg:size-8" />
        </span>
      </div>
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4 items-stretch">
        {careers.map((val) => (
          <CareerCard
            key={val.slug}
            alt={val.logoAlt}
            duration={{ start: val.startDate, end: val.endDate }}
            pathName={val.slug}
            position={val.position}
            tags={val.tags}
            title={val.title}
            src={resolveAssetImage(val.logoUrl)}
          />
        ))}
      </div>
    </section>
  );
};

export default Career;
