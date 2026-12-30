import { getProfile } from "@/lib/portfolio-data";
import {
  mdiForum,
  mdiGithub,
  mdiGmail,
  mdiLinkedin,
  mdiWhatsapp,
} from "@mdi/js";
import Icon from "@mdi/react";
import Link from "next/link";
import CopyClipboard from "./CopyClipboard";
import Tooltip from "./Tooltip";

const iconButtonClass =
  "size-11 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

const Footer = async () => {
  const profile = await getProfile();
  const yearNow = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="flex flex-col w-full justify-center px-4 md:px-10 lg:px-20 mt-28 gap-5 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row gap-8 justify-between pt-8 pb-16 border-t border-slate-200 dark:border-slate-800 w-full">
        <div className="space-y-3 max-w-md">
          <h2 className="font-extrabold text-xl md:text-2xl text-slate-900 dark:text-white tracking-tight">
            About This Page
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            This portfolio is built using Next.js 16 App Router with TypeScript,
            React 19, and Tailwind CSS. Deployed using Docker on VPS.
          </p>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl md:text-2xl font-extrabold text-blue-600 dark:text-blue-400">
              Contact Me!
            </h2>
            <Icon
              path={mdiForum}
              size={0.9}
              className="text-blue-600 dark:text-blue-400"
            />
          </div>
          <div className="flex items-center gap-3">
            <Tooltip text="LinkedIn" position="top">
              <Link
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                className={iconButtonClass}
              >
                <Icon path={mdiLinkedin} size={1.1} />
              </Link>
            </Tooltip>
            <Tooltip text={profile.email} position="top">
              <CopyClipboard
                className={iconButtonClass}
                ariaLabel={`Copy email address ${profile.email}`}
                displayText={null}
                textCopy={profile.email}
                leftIcon={mdiGmail}
                iconSize={1.1}
              />
            </Tooltip>
            <Tooltip text="WhatsApp" position="top">
              <Link
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Contact"
                className={iconButtonClass}
              >
                <Icon path={mdiWhatsapp} size={1.1} />
              </Link>
            </Tooltip>
            <Tooltip text="GitHub" position="top">
              <Link
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                className={iconButtonClass}
              >
                <Icon path={mdiGithub} size={1.1} />
              </Link>
            </Tooltip>
          </div>
        </div>
      </div>
      <p className="font-medium text-center text-xs text-slate-400 dark:text-slate-600 mb-8">
        &copy; {yearNow} — Tejofolio. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
