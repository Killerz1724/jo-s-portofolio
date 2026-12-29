import FileLink from "@/components/FileLink";
import { mdiArrowRight, mdiFile, mdiGithub, mdiLinkedin } from "@mdi/js";
import Icon from "@mdi/react";
import Image from "next/image";
import Link from "next/link";

const Headline = () => {
  return (
    <section
      id="headline"
      className="flex flex-col lg:flex-row w-full items-center justify-between gap-10 scroll-mt-24"
    >
      <div className="flex flex-col w-full lg:w-1/2 items-center justify-center">
        <h1 className="font-black text-3xl sm:text-4xl lg:text-5xl text-slate-900 dark:text-white tracking-tight mb-5 text-center">
          Hello <span className="text-blue-600 dark:text-blue-400">Comrade!</span>
        </h1>
        <div className="relative rounded-3xl overflow-hidden border-4 border-slate-100 dark:border-slate-800 shadow-xl dark:shadow-blue-500/5 bg-slate-50 dark:bg-slate-900/50">
          <Image
            src="https://ik.imagekit.io/h8gwh0hf8/jo-s-portfolio/Tejo_2.png"
            alt="Tejo Rifqi Hananto photo"
            width={300}
            height={300}
            preload
            fetchPriority="high"
            className="w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] object-cover"
          />
        </div>
      </div>
      <div className="flex gap-5 flex-col items-center lg:items-start lg:w-1/2">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-100 dark:border-blue-900/40">
          Software Engineering &bull; Machine Learning
        </span>
        <p className="text-center lg:text-left text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-prose">
          My name is Tejo Rifqi Hananto, also known as{" "}
          <span className="font-semibold text-blue-600 dark:text-blue-400">Tejo</span>. I am a Biomedical
          Engineering graduate with a strong passion for Machine Learning and
          Software Engineering. I aim to leverage my interdisciplinary skills to
          develop impactful solutions that improve quality of life through
          advanced technology.
        </p>
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
          <FileLink
            leftIcon={mdiFile}
            link="https://ik.imagekit.io/h8gwh0hf8/jo-s-portfolio/CV_Tejo%20Rifqi%20Hananto.pdf"
          >
            See My CV
          </FileLink>
          <Link
            href="/dashboard#projects"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl font-semibold text-sm text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm hover:shadow hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            <span>Explore Projects</span>
            <Icon path={mdiArrowRight} size={0.85} />
          </Link>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          <Link
            href="/linkedin"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn Profile"
            className="size-11 flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 dark:hover:border-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Icon path={mdiLinkedin} size={1} />
          </Link>
          <Link
            href="https://github.com/Killerz1724"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Profile"
            className="size-11 flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 dark:hover:border-blue-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Icon path={mdiGithub} size={1} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Headline;
