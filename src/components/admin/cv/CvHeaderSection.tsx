"use client";

import type { CvHeaderData, ProfileRecord } from "@/db/schema";
import {
  ensureAbsoluteUrl,
  extractPhoneFromWhatsapp,
  stripUrlProtocol,
} from "@/lib/cv-helpers";
import { mdiSync } from "@mdi/js";
import Icon from "@mdi/react";
import React from "react";
import { cvActionChipClass, cvInputClass, cvLabelClass } from "./cv-styles";

interface CvHeaderSectionProps {
  header: CvHeaderData;
  profile: ProfileRecord;
  onChange: (next: CvHeaderData) => void;
}

export default function CvHeaderSection({
  header,
  profile,
  onChange,
}: CvHeaderSectionProps) {
  function updateField<K extends keyof CvHeaderData>(
    key: K,
    value: CvHeaderData[K]
  ) {
    onChange({ ...header, [key]: value });
  }

  function handleSyncFromProfile() {
    const resolvedLinkedin = ensureAbsoluteUrl(profile.linkedinUrl);
    const phone = extractPhoneFromWhatsapp(profile.whatsappUrl);
    onChange({
      ...header,
      fullName: profile.fullName,
      phone: phone || header.phone,
      email: profile.email,
      linkedinDisplay:
        header.linkedinDisplay.trim() || stripUrlProtocol(resolvedLinkedin),
      linkedinUrl: resolvedLinkedin,
      githubUrl: ensureAbsoluteUrl(profile.githubUrl),
      summary: profile.bio,
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Header &amp; Summary
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Name renders uppercase bold (18pt); contact links become clickable
            in the exported PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSyncFromProfile}
          className={cvActionChipClass}
        >
          <Icon path={mdiSync} size={0.65} />
          <span>Sync from Profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="cv-full-name" className={cvLabelClass}>
            Full Name
          </label>
          <input
            id="cv-full-name"
            type="text"
            value={header.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-phone" className={cvLabelClass}>
            Phone Number
          </label>
          <input
            id="cv-phone"
            type="text"
            value={header.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="081313568703"
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-email" className={cvLabelClass}>
            Email
          </label>
          <input
            id="cv-email"
            type="email"
            value={header.email}
            onChange={(e) => updateField("email", e.target.value)}
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-location" className={cvLabelClass}>
            Location Line
          </label>
          <input
            id="cv-location"
            type="text"
            value={header.location}
            onChange={(e) => updateField("location", e.target.value)}
            placeholder="Kabupaten Sleman, Daerah Istimewa Yogyakarta"
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-linkedin-display" className={cvLabelClass}>
            LinkedIn Display Text
          </label>
          <input
            id="cv-linkedin-display"
            type="text"
            value={header.linkedinDisplay}
            onChange={(e) => updateField("linkedinDisplay", e.target.value)}
            placeholder="linkedin.com/in/..."
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-linkedin-url" className={cvLabelClass}>
            LinkedIn Clickable URL
          </label>
          <input
            id="cv-linkedin-url"
            type="text"
            value={header.linkedinUrl}
            onChange={(e) => updateField("linkedinUrl", e.target.value)}
            placeholder="https://www.linkedin.com/in/..."
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-github" className={cvLabelClass}>
            GitHub URL
          </label>
          <input
            id="cv-github"
            type="text"
            value={header.githubUrl}
            onChange={(e) => updateField("githubUrl", e.target.value)}
            placeholder="https://github.com/..."
            className={cvInputClass}
          />
        </div>
        <div>
          <label htmlFor="cv-website" className={cvLabelClass}>
            Portfolio / Website URL
          </label>
          <input
            id="cv-website"
            type="text"
            value={header.websiteUrl}
            onChange={(e) => updateField("websiteUrl", e.target.value)}
            placeholder="https://tejofolio.xyz"
            className={cvInputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cv-summary" className={cvLabelClass}>
          Professional Summary
        </label>
        <textarea
          id="cv-summary"
          rows={5}
          value={header.summary}
          onChange={(e) => updateField("summary", e.target.value)}
          className={cvInputClass}
        />
      </div>
    </div>
  );
}
