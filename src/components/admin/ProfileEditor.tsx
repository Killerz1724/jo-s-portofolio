"use client";

import { saveProfileAction } from "@/app/admin/actions";
import type { ProfileRecord, ProofChipItem } from "@/db/schema";
import {
  mdiAlertCircleOutline,
  mdiCheckCircleOutline,
  mdiContentSaveOutline,
  mdiFilePdfBox,
  mdiPlus,
  mdiTrashCanOutline,
} from "@mdi/js";
import Icon from "@mdi/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import MediaUploader from "./MediaUploader";

interface ProfileEditorProps {
  initialProfile: ProfileRecord;
  dbConnected: boolean;
}

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5";

export default function ProfileEditor({
  initialProfile,
  dbConnected,
}: ProfileEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [greeting, setGreeting] = useState(initialProfile.greeting);
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [roleSubtitle, setRoleSubtitle] = useState(initialProfile.roleSubtitle);
  const [bio, setBio] = useState(initialProfile.bio);
  const [photoUrl, setPhotoUrl] = useState(initialProfile.photoUrl);
  const [cvUrl, setCvUrl] = useState(initialProfile.cvUrl);
  const [proofChips, setProofChips] = useState<ProofChipItem[]>(
    initialProfile.proofChips
  );
  const [email, setEmail] = useState(initialProfile.email);
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile.linkedinUrl);
  const [githubUrl, setGithubUrl] = useState(initialProfile.githubUrl);
  const [whatsappUrl, setWhatsappUrl] = useState(initialProfile.whatsappUrl);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleChipUpdate(index: number, patch: Partial<ProofChipItem>) {
    setProofChips((prev) =>
      prev.map((chip, i) => (i === index ? { ...chip, ...patch } : chip))
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await saveProfileAction({
        greeting,
        fullName,
        roleSubtitle,
        bio,
        photoUrl,
        cvUrl,
        proofChips,
        email,
        linkedinUrl,
        githubUrl,
        whatsappUrl,
      });

      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
        <h1 className="font-extrabold text-2xl text-slate-900 dark:text-white">
          Profile &amp; Hero
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-greeting" className={labelClass}>
              Greeting Eyebrow
            </label>
            <input
              id="profile-greeting"
              type="text"
              required
              value={greeting}
              onChange={(e) => setGreeting(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="profile-fullName" className={labelClass}>
              Full Name
            </label>
            <input
              id="profile-fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-role" className={labelClass}>
            Role Subtitle
          </label>
          <input
            id="profile-role"
            type="text"
            required
            value={roleSubtitle}
            onChange={(e) => setRoleSubtitle(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="profile-bio" className={labelClass}>
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={4}
            required
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hero Proof Chips (max 6)
            </span>
            {proofChips.length < 6 && (
              <button
                type="button"
                onClick={() =>
                  setProofChips((prev) => [
                    ...prev,
                    { label: "", iconKey: null },
                  ])
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60"
              >
                <Icon path={mdiPlus} size={0.65} />
                <span>Add Chip</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            {proofChips.map((chip, index) => (
              <div
                key={index}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2"
              >
                <input
                  type="text"
                  value={chip.label}
                  onChange={(e) =>
                    handleChipUpdate(index, { label: e.target.value })
                  }
                  placeholder="e.g. Next.js & TypeScript"
                  className={inputClass}
                />
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={chip.iconKey === "check"}
                    onChange={(e) =>
                      handleChipUpdate(index, {
                        iconKey: e.target.checked ? "check" : null,
                      })
                    }
                    className="rounded border-slate-300"
                  />
                  Verified badge
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setProofChips((prev) => prev.filter((_, i) => i !== index))
                  }
                  aria-label={`Remove chip ${index + 1}`}
                  className="size-10 flex items-center justify-center rounded-xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex-shrink-0"
                >
                  <Icon path={mdiTrashCanOutline} size={0.75} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-xl text-slate-900 dark:text-white">
            Portrait Photo &amp; CV PDF
          </h2>
          <Link
            href="/admin/cv-builder"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-950 border border-blue-200 dark:border-blue-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Icon path={mdiFilePdfBox} size={0.75} />
            <span>Open CV Builder</span>
          </Link>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="profile-photoUrl" className={labelClass}>
              Portrait Photo URL
            </label>
            <input
              id="profile-photoUrl"
              type="text"
              required
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className={inputClass}
            />
          </div>
          <MediaUploader
            folder="profile"
            accept="image/jpeg,image/png,image/webp,image/avif"
            label="Upload New Portrait Photo"
            currentUrl={photoUrl}
            onUploaded={(info) => setPhotoUrl(info.url)}
          />
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label htmlFor="profile-cvUrl" className={labelClass}>
              CV PDF URL
            </label>
            <input
              id="profile-cvUrl"
              type="text"
              required
              value={cvUrl}
              onChange={(e) => setCvUrl(e.target.value)}
              className={inputClass}
            />
          </div>
          <MediaUploader
            folder="cv"
            accept="application/pdf"
            label="Upload New CV PDF"
            currentUrl={cvUrl}
            onUploaded={(info) => setCvUrl(info.url)}
          />
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="font-bold text-xl text-slate-900 dark:text-white">
          Contact &amp; Social Links
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-email" className={labelClass}>
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="profile-whatsapp" className={labelClass}>
              WhatsApp URL
            </label>
            <input
              id="profile-whatsapp"
              type="text"
              required
              value={whatsappUrl}
              onChange={(e) => setWhatsappUrl(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="profile-linkedin" className={labelClass}>
              LinkedIn URL or Path
            </label>
            <input
              id="profile-linkedin"
              type="text"
              required
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="profile-github" className={labelClass}>
              GitHub URL
            </label>
            <input
              id="profile-github"
              type="text"
              required
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {feedback && (
        <div
          role="status"
          className={
            feedback.type === "success"
              ? "flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 p-3.5 text-sm text-emerald-700 dark:text-emerald-300"
              : "flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 p-3.5 text-sm text-rose-700 dark:text-rose-300"
          }
        >
          <Icon
            path={
              feedback.type === "success"
                ? mdiCheckCircleOutline
                : mdiAlertCircleOutline
            }
            size={0.85}
          />
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending || !dbConnected}
          className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 dark:disabled:bg-slate-700 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Icon path={mdiContentSaveOutline} size={0.85} />
          <span>{isPending ? "Saving..." : "Save Profile"}</span>
        </button>
      </div>
    </form>
  );
}
