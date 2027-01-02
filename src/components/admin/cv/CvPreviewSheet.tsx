"use client";

import type { CvDocumentData } from "@/db/schema";
import {
  buildCertificationsLine,
  buildCompactProjectsLine,
} from "@/lib/cv-helpers";
import React, { useEffect, useRef, useState } from "react";

// Exact A4 dimensions at 96 CSS px per inch (595.28pt x 841.89pt)
const A4_WIDTH_PX = (595.28 / 72) * 96; // ~793.7px
const A4_HEIGHT_PX = (841.89 / 72) * 96; // ~1122.5px

interface CvPreviewSheetProps {
  data: CvDocumentData;
  onEstimatedPagesChange?: (pages: number) => void;
  allowFullScale?: boolean;
}

export default function CvPreviewSheet({
  data,
  onEstimatedPagesChange,
  allowFullScale = false,
}: CvPreviewSheetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const container = containerRef.current;
    const sheet = sheetRef.current;
    if (!container || !sheet) return;

    const updateMetrics = () => {
      const availableWidth = container.clientWidth;
      if (availableWidth > 0) {
        const nextScale = allowFullScale
          ? Math.min(1.15, availableWidth / A4_WIDTH_PX)
          : Math.min(1, availableWidth / A4_WIDTH_PX);
        setScale(nextScale);
      }

      const measuredHeight = Math.max(A4_HEIGHT_PX, sheet.scrollHeight);
      setSheetHeight(measuredHeight);
      if (onEstimatedPagesChange) {
        const pages = Math.max(1, Math.ceil((measuredHeight - 24) / A4_HEIGHT_PX));
        onEstimatedPagesChange(pages);
      }
    };

    updateMetrics();

    const observer = new ResizeObserver(updateMetrics);
    observer.observe(container);
    observer.observe(sheet);

    return () => observer.disconnect();
  }, [allowFullScale, data, onEstimatedPagesChange]);

  const { header, sectionVisibility } = data;
  const contactItems = [
    header.phone.trim(),
    header.email.trim(),
    header.linkedinDisplay.trim() || header.linkedinUrl.trim(),
    header.githubUrl.trim(),
    header.websiteUrl.trim(),
  ].filter(Boolean);

  const visibleEducation = data.education.filter((e) => e.included);
  const visibleWork = data.workExperiences.filter((e) => e.included);
  const visibleFeaturedProjects = data.featuredProjects.filter(
    (e) => e.included
  );
  const visibleOrgs = data.organisations.filter((e) => e.included);

  const compactProjectsText = buildCompactProjectsLine(data.compactProjects);
  const hardSkillsText = data.hardSkills
    .map((s) => s.trim())
    .filter(Boolean)
    .join(", ");
  const certificationsText = buildCertificationsLine(data.certifications);
  const customRows = data.customOtherRows.filter(
    (row) => row.included && (row.label.trim() || row.content.trim())
  );

  const hasBottomRows = Boolean(
    compactProjectsText ||
      hardSkillsText ||
      certificationsText ||
      customRows.length > 0
  );

  const pageBreakCount = Math.max(
    0,
    Math.ceil((sheetHeight - 24) / A4_HEIGHT_PX) - 1
  );

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div
        className="relative mx-auto"
        style={{
          width: `${A4_WIDTH_PX * scale}px`,
          height: `${sheetHeight * scale}px`,
        }}
      >
        <div
          ref={sheetRef}
          style={{
            width: "595.28pt",
            minHeight: "841.89pt",
            padding: "28pt 20pt",
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            fontFamily: "Arial, Helvetica, sans-serif",
            color: "#000000",
            backgroundColor: "#ffffff",
            boxSizing: "border-box",
          }}
          className="relative shadow-md border border-slate-300 dark:border-slate-700"
        >
          {/* Page break guide lines */}
          {Array.from({ length: pageBreakCount }).map((_, index) => {
            const topPx = A4_HEIGHT_PX * (index + 1);
            return (
              <div
                key={index}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 flex items-center justify-end pr-2 border-t border-dashed border-blue-500/70"
                style={{ top: `${topPx}px` }}
              >
                <span className="bg-blue-600 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-b">
                  Page {index + 2}
                </span>
              </div>
            );
          })}

          {/* HEADER */}
          <header style={{ marginBottom: "8pt" }}>
            <h1
              style={{
                fontSize: "18pt",
                fontWeight: 700,
                lineHeight: "22pt",
                margin: 0,
                color: "#000000",
                letterSpacing: "0.01em",
              }}
            >
              {(header.fullName.trim() || "YOUR NAME").toUpperCase()}
            </h1>

            {contactItems.length > 0 && (
              <p
                style={{
                  fontSize: "9pt",
                  lineHeight: "12pt",
                  margin: "2pt 0 0 0",
                  color: "#808080",
                  wordBreak: "break-word",
                }}
              >
                {contactItems.join(" | ")}
              </p>
            )}

            {header.location.trim() && (
              <p
                style={{
                  fontSize: "9pt",
                  lineHeight: "12pt",
                  margin: 0,
                  color: "#808080",
                }}
              >
                {header.location}
              </p>
            )}

            {header.summary.trim() && (
              <p
                style={{
                  fontSize: "9pt",
                  lineHeight: "12.5pt",
                  margin: "5pt 0 0 0",
                  color: "#000000",
                }}
              >
                {header.summary}
              </p>
            )}
          </header>

          {/* 1. EDUCATION LEVEL */}
          {sectionVisibility.education && visibleEducation.length > 0 && (
            <section style={{ marginTop: "11pt" }}>
              <h2
                style={{
                  fontSize: "12pt",
                  fontWeight: 700,
                  lineHeight: "15pt",
                  margin: "0 0 7pt 0",
                  paddingBottom: "3pt",
                  borderBottom: "0.9pt solid #000000",
                  color: "#000000",
                }}
              >
                Education Level
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "8pt" }}>
                {visibleEducation.map((entry) => (
                  <div key={entry.id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "12pt",
                        fontSize: "9pt",
                        lineHeight: "12.2pt",
                      }}
                    >
                      <div>
                        <strong style={{ fontWeight: 700, color: "#000000" }}>
                          {entry.institution}
                        </strong>
                        {entry.location.trim() && (
                          <span style={{ color: "#808080" }}>
                            {" "}
                            - {entry.location}
                          </span>
                        )}
                      </div>
                      <span style={{ color: "#000000", whiteSpace: "nowrap" }}>
                        {entry.dateRange}
                      </span>
                    </div>
                    {entry.degree.trim() && (
                      <p
                        style={{
                          fontSize: "9pt",
                          lineHeight: "12pt",
                          fontStyle: "italic",
                          margin: 0,
                          color: "#000000",
                        }}
                      >
                        {entry.degree}
                      </p>
                    )}
                    {entry.bullets.some((b) => b.included && b.text.trim()) && (
                      <ul
                        style={{
                          margin: "1.5pt 0 0 0",
                          paddingLeft: "12pt",
                          listStyleType: "disc",
                          fontSize: "9pt",
                          lineHeight: "12.2pt",
                          color: "#000000",
                        }}
                      >
                        {entry.bullets
                          .filter((b) => b.included && b.text.trim())
                          .map((b) => (
                            <li key={b.id} style={{ marginBottom: "1.8pt" }}>
                              {b.text}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. WORK EXPERIENCES */}
          {sectionVisibility.work && visibleWork.length > 0 && (
            <section style={{ marginTop: "11pt" }}>
              <h2
                style={{
                  fontSize: "12pt",
                  fontWeight: 700,
                  lineHeight: "15pt",
                  margin: "0 0 7pt 0",
                  paddingBottom: "3pt",
                  borderBottom: "0.9pt solid #000000",
                  color: "#000000",
                }}
              >
                Work Experiences
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "9pt" }}>
                {visibleWork.map((entry) => (
                  <div key={entry.id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "12pt",
                        fontSize: "9pt",
                        lineHeight: "12.2pt",
                      }}
                    >
                      <div>
                        <strong style={{ fontWeight: 700, color: "#000000" }}>
                          {entry.organization}
                        </strong>
                        {entry.location.trim() && (
                          <span style={{ color: "#808080" }}>
                            {" "}
                            - {entry.location}
                          </span>
                        )}
                      </div>
                      <span style={{ color: "#000000", whiteSpace: "nowrap" }}>
                        {entry.dateRange}
                      </span>
                    </div>
                    {entry.role.trim() && (
                      <p
                        style={{
                          fontSize: "9pt",
                          lineHeight: "12pt",
                          fontStyle: "italic",
                          margin: 0,
                          color: "#000000",
                        }}
                      >
                        {entry.role}
                      </p>
                    )}
                    {entry.description.trim() && (
                      <p
                        style={{
                          fontSize: "9pt",
                          lineHeight: "12pt",
                          margin: "0 0 1.5pt 0",
                          color: "#808080",
                        }}
                      >
                        {entry.description}
                      </p>
                    )}
                    {entry.bullets.some((b) => b.included && b.text.trim()) && (
                      <ul
                        style={{
                          margin: "1pt 0 0 0",
                          paddingLeft: "12pt",
                          listStyleType: "disc",
                          fontSize: "9pt",
                          lineHeight: "12.2pt",
                          color: "#000000",
                        }}
                      >
                        {entry.bullets
                          .filter((b) => b.included && b.text.trim())
                          .map((b) => (
                            <li key={b.id} style={{ marginBottom: "1.8pt" }}>
                              {b.text}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. PROJECTS */}
          {sectionVisibility.projects && visibleFeaturedProjects.length > 0 && (
            <section style={{ marginTop: "11pt" }}>
              <h2
                style={{
                  fontSize: "12pt",
                  fontWeight: 700,
                  lineHeight: "15pt",
                  margin: "0 0 7pt 0",
                  paddingBottom: "3pt",
                  borderBottom: "0.9pt solid #000000",
                  color: "#000000",
                }}
              >
                Projects
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "9pt" }}>
                {visibleFeaturedProjects.map((entry) => (
                  <div key={entry.id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "12pt",
                        fontSize: "9pt",
                        lineHeight: "12.2pt",
                      }}
                    >
                      <div style={{ fontWeight: 700, color: "#000000" }}>
                        {entry.title}
                        {entry.subtitle.trim() ? ` | ${entry.subtitle}` : ""}
                      </div>
                      <span style={{ color: "#000000", whiteSpace: "nowrap" }}>
                        {entry.dateRange}
                      </span>
                    </div>
                    {entry.description.trim() && (
                      <p
                        style={{
                          fontSize: "9pt",
                          lineHeight: "12pt",
                          margin: "0 0 1.5pt 0",
                          color: "#808080",
                        }}
                      >
                        {entry.description}
                      </p>
                    )}
                    {entry.bullets.some((b) => b.included && b.text.trim()) && (
                      <ul
                        style={{
                          margin: "1pt 0 0 0",
                          paddingLeft: "12pt",
                          listStyleType: "disc",
                          fontSize: "9pt",
                          lineHeight: "12.2pt",
                          color: "#000000",
                        }}
                      >
                        {entry.bullets
                          .filter((b) => b.included && b.text.trim())
                          .map((b) => (
                            <li key={b.id} style={{ marginBottom: "1.8pt" }}>
                              {b.text}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. ORGANISATIONAL EXPERIENCE */}
          {sectionVisibility.organisation && visibleOrgs.length > 0 && (
            <section style={{ marginTop: "11pt" }}>
              <h2
                style={{
                  fontSize: "12pt",
                  fontWeight: 700,
                  lineHeight: "15pt",
                  margin: "0 0 7pt 0",
                  paddingBottom: "3pt",
                  borderBottom: "0.9pt solid #000000",
                  color: "#000000",
                }}
              >
                Organisational Experience
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "9pt" }}>
                {visibleOrgs.map((entry) => (
                  <div key={entry.id}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "12pt",
                        fontSize: "9pt",
                        lineHeight: "12.2pt",
                      }}
                    >
                      <div>
                        <strong style={{ fontWeight: 700, color: "#000000" }}>
                          {entry.organization}
                        </strong>
                        {entry.location.trim() && (
                          <span style={{ color: "#808080" }}>
                            {" "}
                            - {entry.location}
                          </span>
                        )}
                      </div>
                      <span style={{ color: "#000000", whiteSpace: "nowrap" }}>
                        {entry.dateRange}
                      </span>
                    </div>
                    {entry.role.trim() && (
                      <p
                        style={{
                          fontSize: "9pt",
                          lineHeight: "12pt",
                          fontStyle: "italic",
                          margin: 0,
                          color: "#000000",
                        }}
                      >
                        {entry.role}
                      </p>
                    )}
                    {entry.description.trim() && (
                      <p
                        style={{
                          fontSize: "9pt",
                          lineHeight: "12pt",
                          margin: "0 0 1.5pt 0",
                          color: "#808080",
                        }}
                      >
                        {entry.description}
                      </p>
                    )}
                    {entry.bullets.some((b) => b.included && b.text.trim()) && (
                      <ul
                        style={{
                          margin: "1pt 0 0 0",
                          paddingLeft: "12pt",
                          listStyleType: "disc",
                          fontSize: "9pt",
                          lineHeight: "12.2pt",
                          color: "#000000",
                        }}
                      >
                        {entry.bullets
                          .filter((b) => b.included && b.text.trim())
                          .map((b) => (
                            <li key={b.id} style={{ marginBottom: "1.8pt" }}>
                              {b.text}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. SKILLS, ACHIEVEMENTS & OTHER EXPERIENCE */}
          {sectionVisibility.skillsAndOther && hasBottomRows && (
            <section style={{ marginTop: "11pt" }}>
              <h2
                style={{
                  fontSize: "12pt",
                  fontWeight: 700,
                  lineHeight: "15pt",
                  margin: "0 0 7pt 0",
                  paddingBottom: "3pt",
                  borderBottom: "0.9pt solid #000000",
                  color: "#000000",
                }}
              >
                Skills, Achievements &amp; Other Experience
              </h2>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "12pt",
                  listStyleType: "disc",
                  fontSize: "9pt",
                  lineHeight: "12.2pt",
                  color: "#000000",
                }}
              >
                {compactProjectsText && (
                  <li style={{ marginBottom: "2.3pt" }}>
                    <strong style={{ fontWeight: 700 }}>Projects:</strong>{" "}
                    {compactProjectsText}
                  </li>
                )}
                {hardSkillsText && (
                  <li style={{ marginBottom: "2.3pt" }}>
                    <strong style={{ fontWeight: 700 }}>Hard Skills:</strong>{" "}
                    {hardSkillsText}
                  </li>
                )}
                {certificationsText && (
                  <li style={{ marginBottom: "2.3pt" }}>
                    <strong style={{ fontWeight: 700 }}>Certification:</strong>{" "}
                    {certificationsText}
                  </li>
                )}
                {customRows.map((row) => {
                  const label = row.label.trim();
                  return (
                    <li key={row.id} style={{ marginBottom: "2.3pt" }}>
                      {label && (
                        <>
                          <strong style={{ fontWeight: 700 }}>
                            {label.endsWith(":") ? label : `${label}:`}
                          </strong>{" "}
                        </>
                      )}
                      {row.content}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
