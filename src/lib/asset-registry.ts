import bangkitLogo from "@/assets/bangkit-logo.png";
import freelanceIcon from "@/assets/freelance-icon.png";
import golangIcon from "@/assets/golang-logo-png.webp";
import nextJsIcon from "@/assets/next-icon.png";
import PostgreSqlIcon from "@/assets/Postgresql_elephant.png";
import reactIcon from "@/assets/react-icon.png";
import seaLabIcon from "@/assets/seo-logo.png";
import tailwindIcon from "@/assets/tailwind-icon.png";
import tensorflowIcon from "@/assets/tensorflow-icon.png";
import tsIcon from "@/assets/typescript-icon.png";
import type { StaticImageData } from "next/image";

const bundledAssets: Record<string, StaticImageData> = {
  "asset:react": reactIcon,
  "asset:nextjs": nextJsIcon,
  "asset:typescript": tsIcon,
  "asset:tailwind": tailwindIcon,
  "asset:golang": golangIcon,
  "asset:postgresql": PostgreSqlIcon,
  "asset:tensorflow": tensorflowIcon,
  "asset:sea-lab": seaLabIcon,
  "asset:bangkit": bangkitLogo,
  "asset:freelance": freelanceIcon,
};

export interface SkillIconMeta {
  src: StaticImageData | string;
  width: number;
  height: number;
  wrapperClassName: string;
  imageClassName: string;
}

const skillIconPresets: Record<string, Omit<SkillIconMeta, "src">> = {
  "asset:react": {
    width: 24,
    height: 24,
    wrapperClassName: "size-6",
    imageClassName: "h-5 w-5 object-contain",
  },
  "asset:nextjs": {
    width: 24,
    height: 24,
    wrapperClassName: "size-6",
    imageClassName: "h-[18px] w-[18px] object-contain dark:invert",
  },
  "asset:typescript": {
    width: 24,
    height: 24,
    wrapperClassName: "size-6",
    imageClassName: "h-[18px] w-[18px] object-contain rounded-[3px]",
  },
  "asset:tailwind": {
    width: 24,
    height: 24,
    wrapperClassName: "size-6",
    imageClassName: "h-6 w-6 object-contain scale-110",
  },
  "asset:golang": {
    width: 40,
    height: 24,
    wrapperClassName: "h-6 w-8 overflow-hidden",
    imageClassName: "h-6 w-8 object-contain scale-125",
  },
  "asset:postgresql": {
    width: 24,
    height: 24,
    wrapperClassName: "size-6",
    imageClassName: "h-5 w-5 object-contain",
  },
  "asset:tensorflow": {
    width: 24,
    height: 24,
    wrapperClassName: "size-6",
    imageClassName: "h-5 w-5 object-contain",
  },
};

const defaultSkillIconPreset: Omit<SkillIconMeta, "src"> = {
  width: 24,
  height: 24,
  wrapperClassName: "size-6",
  imageClassName: "h-5 w-5 object-contain",
};

export function resolveAssetImage(
  urlOrKey?: string | null
): StaticImageData | string | undefined {
  if (!urlOrKey) return undefined;
  return bundledAssets[urlOrKey] ?? urlOrKey;
}

export function getSkillIconMeta(
  urlOrKey?: string | null
): SkillIconMeta | null {
  const src = resolveAssetImage(urlOrKey);
  if (!src || !urlOrKey) return null;

  const preset = skillIconPresets[urlOrKey] ?? defaultSkillIconPreset;
  return { src, ...preset };
}
