import golangIcon from "@/assets/golang-logo-png.webp";
import nextJsIcon from "@/assets/next-icon.png";
import PostgreSqlIcon from "@/assets/Postgresql_elephant.png";
import reactIcon from "@/assets/react-icon.png";
import tailwindIcon from "@/assets/tailwind-icon.png";
import tensorflowIcon from "@/assets/tensorflow-icon.png";
import tsIcon from "@/assets/typescript-icon.png";
import {
  mdiBrain,
  mdiCodeTags,
  mdiDatabase,
  mdiHammerScrewdriver,
  mdiWrenchOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import clsx from "clsx";
import Image, { StaticImageData } from "next/image";

interface SkillItem {
  name: string;
  icon: StaticImageData;
  width: number;
  height: number;
  wrapperClassName: string;
  imageClassName: string;
}

interface SkillCategory {
  title: string;
  subtitle: string;
  icon: string;
  primary: SkillItem[];
  complementary: string[];
}

const skillCategories: SkillCategory[] = [
  {
    title: "Frontend Development",
    subtitle: "Responsive interfaces, state management, and modern web frameworks",
    icon: mdiCodeTags,
    primary: [
      {
        name: "React",
        icon: reactIcon,
        width: 24,
        height: 24,
        wrapperClassName: "size-6",
        imageClassName: "h-5 w-5 object-contain",
      },
      {
        name: "Next.js",
        icon: nextJsIcon,
        width: 24,
        height: 24,
        wrapperClassName: "size-6",
        imageClassName: "h-[18px] w-[18px] object-contain dark:invert",
      },
      {
        name: "TypeScript",
        icon: tsIcon,
        width: 24,
        height: 24,
        wrapperClassName: "size-6",
        imageClassName: "h-[18px] w-[18px] object-contain rounded-[3px]",
      },
      {
        name: "Tailwind CSS",
        icon: tailwindIcon,
        width: 24,
        height: 24,
        wrapperClassName: "size-6",
        imageClassName: "h-6 w-6 object-contain scale-110",
      },
    ],
    complementary: [
      "Zustand",
      "Redux",
      "React Query",
      "React Hook Form",
      "Framer Motion",
      "shadcn/ui",
    ],
  },
  {
    title: "Backend & Databases",
    subtitle: "APIs, relational data modeling, authentication, and cloud storage",
    icon: mdiDatabase,
    primary: [
      {
        name: "Golang",
        icon: golangIcon,
        width: 40,
        height: 24,
        wrapperClassName: "h-6 w-8 overflow-hidden",
        imageClassName: "h-6 w-8 object-contain scale-125",
      },
      {
        name: "PostgreSQL",
        icon: PostgreSqlIcon,
        width: 24,
        height: 24,
        wrapperClassName: "size-6",
        imageClassName: "h-5 w-5 object-contain",
      },
    ],
    complementary: ["Gin", "RESTful APIs", "JWT Auth", "Supabase"],
  },
  {
    title: "Machine Learning & Data",
    subtitle: "Deep learning models and data preparation pipelines",
    icon: mdiBrain,
    primary: [
      {
        name: "TensorFlow",
        icon: tensorflowIcon,
        width: 24,
        height: 24,
        wrapperClassName: "size-6",
        imageClassName: "h-5 w-5 object-contain",
      },
    ],
    complementary: ["Python", "Dataset Scraping"],
  },
  {
    title: "DevOps & Engineering Tools",
    subtitle: "Containerization, deployment, version control, and web performance",
    icon: mdiWrenchOutline,
    primary: [],
    complementary: ["Docker", "Nginx", "Git & GitHub", "Lighthouse"],
  },
];

const Skills = () => {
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
        {skillCategories.map((category) => (
          <div
            key={category.title}
            className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-blue-400/70 dark:hover:border-blue-500/60 transition-colors duration-300"
          >
            <div className="flex items-start gap-3">
              <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex-shrink-0">
                <Icon path={category.icon} size={0.95} />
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
              {category.primary.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100"
                >
                  <span
                    className={clsx(
                      "inline-flex items-center justify-center flex-shrink-0",
                      skill.wrapperClassName
                    )}
                  >
                    <Image
                      src={skill.icon}
                      alt={`${skill.name} icon`}
                      width={skill.width}
                      height={skill.height}
                      className={skill.imageClassName}
                    />
                  </span>
                  <span>{skill.name}</span>
                </span>
              ))}

              {category.complementary.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center min-h-[38px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
