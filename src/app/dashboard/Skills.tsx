import type { SkillIconCategoryKey } from "@/db/schema";
import { getSkillIconMeta } from "@/lib/asset-registry";
import { getPublishedSkillCategories } from "@/lib/portfolio-data";
import {
  mdiBrain,
  mdiCodeTags,
  mdiDatabase,
  mdiHammerScrewdriver,
  mdiWrenchOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import Image from "next/image";

const categoryIconMap: Record<SkillIconCategoryKey, string> = {
  code: mdiCodeTags,
  database: mdiDatabase,
  brain: mdiBrain,
  wrench: mdiWrenchOutline,
};

const Skills = async () => {
  const categories = await getPublishedSkillCategories();

  return (
    <section
      id="skills"
      className="flex flex-col items-center gap-4 w-full scroll-mt-24"
    >
      <div className="flex items-center gap-3">
        <h2 className="font-extrabold text-3xl lg:text-4xl text-slate-900 dark:text-white tracking-tight">
          My <span className="text-blue-600 dark:text-blue-400">Skills</span>
        </h2>
        <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
          <Icon path={mdiHammerScrewdriver} className="size-7 lg:size-8" />
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full mt-4">
        {categories.map((category) => {
          const primarySkills = category.skills.filter((s) => s.isPrimary);
          const complementarySkills = category.skills.filter(
            (s) => !s.isPrimary
          );
          const categoryIcon = categoryIconMap[category.iconKey] ?? mdiCodeTags;

          return (
            <div
              key={category.slug}
              className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-blue-400/70 dark:hover:border-blue-500/60 transition-colors duration-300"
            >
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex-shrink-0">
                  <Icon path={categoryIcon} size={0.95} />
                </span>
                <div className="space-y-0.5">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-snug">
                    {category.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {category.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {primarySkills.map((skill) => {
                  const iconMeta = getSkillIconMeta(skill.iconUrl);
                  return (
                    <span
                      key={skill.name}
                      className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100"
                    >
                      {iconMeta && (
                        <span
                          className={clsx(
                            "inline-flex items-center justify-center flex-shrink-0",
                            iconMeta.wrapperClassName
                          )}
                        >
                          <Image
                            src={iconMeta.src}
                            alt={`${skill.name} icon`}
                            width={iconMeta.width}
                            height={iconMeta.height}
                            className={iconMeta.imageClassName}
                          />
                        </span>
                      )}
                      <span>{skill.name}</span>
                    </span>
                  );
                })}

                {complementarySkills.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Skills;
