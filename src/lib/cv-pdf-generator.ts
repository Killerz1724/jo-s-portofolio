import type { CvDocumentData } from "@/db/schema";
import {
  PDFDocument,
  PDFName,
  PDFString,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import {
  buildCertificationsLine,
  buildCompactProjectsLine,
  ensureAbsoluteUrl,
} from "./cv-helpers";

// Exact A4 dimensions matching the scanned CV_Tejo Rifqi Hananto.pdf
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 20;
const MARGIN_TOP = 28;
const MARGIN_BOTTOM = 28;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 555.28 pt

const COLOR_BLACK = rgb(0, 0, 0);
const COLOR_GRAY = rgb(0.502, 0.502, 0.502);

const NAME_SIZE = 18;
const NAME_LINE_HEIGHT = 22;
const SECTION_SIZE = 12;
const SECTION_LINE_HEIGHT = 15;
const BODY_SIZE = 9;
const CONTACT_LINE_HEIGHT = 12;
const SUMMARY_LINE_HEIGHT = 12.5;
const DESC_LINE_HEIGHT = 12;
const BULLET_LINE_HEIGHT = 12.2;
const BULLET_INDENT = 12;
const BULLET_RADIUS = 1.5;
const BULLET_GAP = 1.8;
const ENTRY_GAP = 9;
const SECTION_GAP_BEFORE = 11;
const SECTION_RULE_THICKNESS = 0.9;
const SECTION_GAP_AFTER_RULE = 8;

const CHAR_REPLACEMENTS: Record<string, string> = {
  "\u00a0": " ",
  "\u200b": "",
  "\u200c": "",
  "\u200d": "",
  "\ufeff": "",
  "\u2192": "->",
  "\u2190": "<-",
  "\u2194": "<->",
  "\u2264": "<=",
  "\u2265": ">=",
  "\u2260": "!=",
  "\u202f": " ",
  "\u2009": " ",
  "\u2010": "-",
  "\u2011": "-",
  "\u2012": "-",
};

// Standard PDF Helvetica fonts use WinAnsiEncoding; sanitize unsupported glyphs
// so user-pasted emojis, arrows, or zero-width spaces never throw at export time.
const WIN_ANSI_EXTRAS = new Set<number>([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030,
  0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022,
  0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
]);

export function sanitizeForWinAnsi(raw: string): string {
  let out = "";
  for (const ch of raw) {
    if (ch === "\n" || ch === "\r" || ch === "\t") {
      out += ch === "\t" ? " " : ch;
      continue;
    }
    const mapped = CHAR_REPLACEMENTS[ch];
    if (mapped !== undefined) {
      out += mapped;
      continue;
    }
    const code = ch.codePointAt(0) ?? 0;
    if (
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa1 && code <= 0xff) ||
      WIN_ANSI_EXTRAS.has(code)
    ) {
      out += ch;
    }
  }
  return out;
}

function splitLongWord(
  word: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const parts: string[] = [];
  let current = "";
  for (const ch of word) {
    const candidate = current + ch;
    if (current && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      parts.push(current);
      current = ch;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapPlainText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const cleaned = sanitizeForWinAnsi(text).replace(/\r\n/g, "\n");
  const paragraphs = cleaned.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        currentLine = candidate;
        continue;
      }

      if (currentLine) {
        lines.push(currentLine);
        currentLine = "";
      }

      if (font.widthOfTextAtSize(word, size) <= maxWidth) {
        currentLine = word;
      } else {
        const chunks = splitLongWord(word, font, size, maxWidth);
        lines.push(...chunks.slice(0, -1));
        currentLine = chunks[chunks.length - 1] ?? "";
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

interface TextRun {
  text: string;
  bold: boolean;
}

function wrapBoldPrefixRuns(
  prefix: string,
  body: string,
  boldFont: PDFFont,
  regularFont: PDFFont,
  size: number,
  maxWidth: number
): TextRun[][] {
  const safePrefix = sanitizeForWinAnsi(prefix).trim();
  const safeBody = sanitizeForWinAnsi(body).replace(/\s+/g, " ").trim();
  const tokens: TextRun[] = [];

  if (safePrefix) {
    tokens.push({ text: `${safePrefix} `, bold: true });
  }
  if (safeBody) {
    const words = safeBody.split(" ");
    words.forEach((word, index) => {
      tokens.push({
        text: index === words.length - 1 ? word : `${word} `,
        bold: false,
      });
    });
  }

  const lines: TextRun[][] = [];
  let currentLine: TextRun[] = [];
  let currentWidth = 0;

  for (const token of tokens) {
    const font = token.bold ? boldFont : regularFont;
    const tokenWidth = font.widthOfTextAtSize(token.text, size);
    const trimmedWidth = font.widthOfTextAtSize(token.text.trimEnd(), size);

    if (currentLine.length === 0 || currentWidth + trimmedWidth <= maxWidth) {
      if (tokenWidth > maxWidth && currentLine.length === 0) {
        const chunks = splitLongWord(token.text.trimEnd(), font, size, maxWidth);
        for (let i = 0; i < chunks.length - 1; i++) {
          lines.push([{ text: chunks[i], bold: token.bold }]);
        }
        const lastChunk = chunks[chunks.length - 1] ?? "";
        const trailing = token.text.endsWith(" ") ? " " : "";
        currentLine = [{ text: lastChunk + trailing, bold: token.bold }];
        currentWidth = font.widthOfTextAtSize(lastChunk + trailing, size);
      } else {
        currentLine.push(token);
        currentWidth += tokenWidth;
      }
      continue;
    }

    lines.push(currentLine);
    currentLine = [token];
    currentWidth = tokenWidth;
  }

  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  return lines;
}

function addUriLinkAnnotation(
  pdfDoc: PDFDocument,
  page: PDFPage,
  rect: [number, number, number, number],
  uri: string
) {
  const safeUri = uri.trim();
  if (!safeUri) return;

  const linkAnnotation = pdfDoc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: rect,
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(safeUri),
    },
  });

  const annotsKey = PDFName.of("Annots");
  const existing = page.node.lookup(annotsKey);
  if (existing && "push" in existing && typeof existing.push === "function") {
    existing.push(linkAnnotation);
  } else {
    page.node.set(annotsKey, pdfDoc.context.obj([linkAnnotation]));
  }
}

interface ContactSegment {
  text: string;
  href?: string;
}

function buildContactSegments(data: CvDocumentData): ContactSegment[] {
  const { header } = data;
  const segments: ContactSegment[] = [];

  if (header.phone.trim()) {
    segments.push({ text: header.phone.trim() });
  }
  if (header.email.trim()) {
    const email = header.email.trim();
    segments.push({ text: email, href: `mailto:${email}` });
  }
  if (header.linkedinDisplay.trim() || header.linkedinUrl.trim()) {
    const display = header.linkedinDisplay.trim() || header.linkedinUrl.trim();
    const href = ensureAbsoluteUrl(header.linkedinUrl || header.linkedinDisplay);
    segments.push({ text: display, href });
  }
  if (header.githubUrl.trim()) {
    const display = header.githubUrl.trim();
    segments.push({ text: display, href: ensureAbsoluteUrl(display) });
  }
  if (header.websiteUrl.trim()) {
    const display = header.websiteUrl.trim();
    segments.push({ text: display, href: ensureAbsoluteUrl(display) });
  }

  return segments;
}

export async function generateCvPdf(
  data: CvDocumentData,
  options?: { documentTitle?: string }
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const pdfDoc = await PDFDocument.create();
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const fullNameClean = sanitizeForWinAnsi(
    data.header.fullName.trim() || "CV"
  );
  pdfDoc.setTitle(options?.documentTitle?.trim() || `${fullNameClean} - CV`);
  pdfDoc.setAuthor(fullNameClean);
  pdfDoc.setCreator("Tejofolio CV Builder");
  pdfDoc.setProducer("pdf-lib");

  let page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let cursorY = PAGE_HEIGHT - MARGIN_TOP;

  function addPage() {
    page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    cursorY = PAGE_HEIGHT - MARGIN_TOP;
  }

  function ensureSpace(heightNeeded: number) {
    if (cursorY - heightNeeded < MARGIN_BOTTOM) {
      addPage();
    }
  }

  function drawSectionHeading(title: string, minFirstBlockHeight = 40) {
    // Keep heading glued to the start of its first entry on the same page
    const headingTotal =
      SECTION_LINE_HEIGHT + 3 + SECTION_GAP_AFTER_RULE;
    const isNearTop = cursorY >= PAGE_HEIGHT - MARGIN_TOP - 2;
    if (!isNearTop) {
      cursorY -= SECTION_GAP_BEFORE;
    }
    ensureSpace(headingTotal + minFirstBlockHeight);

    const baselineY = cursorY - SECTION_SIZE * 0.82;
    page.drawText(sanitizeForWinAnsi(title), {
      x: MARGIN_X,
      y: baselineY,
      size: SECTION_SIZE,
      font: bold,
      color: COLOR_BLACK,
    });

    const ruleY = baselineY - 3.8;
    page.drawLine({
      start: { x: MARGIN_X, y: ruleY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: ruleY },
      thickness: SECTION_RULE_THICKNESS,
      color: COLOR_BLACK,
    });

    cursorY = ruleY - SECTION_GAP_AFTER_RULE;
  }

  function drawBullets(texts: string[]) {
    const bulletMaxWidth = CONTENT_WIDTH - BULLET_INDENT;
    for (const rawBullet of texts) {
      const lines = wrapPlainText(rawBullet, regular, BODY_SIZE, bulletMaxWidth);
      if (lines.length === 0) continue;

      lines.forEach((line, lineIndex) => {
        ensureSpace(BULLET_LINE_HEIGHT);
        const baselineY = cursorY - BODY_SIZE * 0.78;

        if (lineIndex === 0) {
          page.drawCircle({
            x: MARGIN_X + 4,
            y: baselineY + BODY_SIZE * 0.34,
            size: BULLET_RADIUS,
            color: COLOR_BLACK,
          });
        }

        page.drawText(line, {
          x: MARGIN_X + BULLET_INDENT,
          y: baselineY,
          size: BODY_SIZE,
          font: regular,
          color: COLOR_BLACK,
        });

        cursorY -= BULLET_LINE_HEIGHT;
      });
      cursorY -= BULLET_GAP;
    }
  }

  function drawEntryHeader({
    primaryLeft,
    secondaryLeft,
    secondaryColor,
    secondaryBold,
    dateRange,
  }: {
    primaryLeft: string;
    secondaryLeft: string;
    secondaryColor: ReturnType<typeof rgb>;
    secondaryBold: boolean;
    dateRange: string;
  }) {
    const safeDate = sanitizeForWinAnsi(dateRange.trim());
    const dateWidth = safeDate ? regular.widthOfTextAtSize(safeDate, BODY_SIZE) : 0;
    const maxLeftWidth = CONTENT_WIDTH - (dateWidth > 0 ? dateWidth + 12 : 0);

    const safePrimary = sanitizeForWinAnsi(primaryLeft.trim());
    const safeSecondary = sanitizeForWinAnsi(secondaryLeft.trimEnd());
    const secondaryFont = secondaryBold ? bold : regular;

    const baselineY = cursorY - BODY_SIZE * 0.78;

    if (safeDate) {
      page.drawText(safeDate, {
        x: PAGE_WIDTH - MARGIN_X - dateWidth,
        y: baselineY,
        size: BODY_SIZE,
        font: regular,
        color: COLOR_BLACK,
      });
    }

    const primaryWidth = bold.widthOfTextAtSize(safePrimary, BODY_SIZE);
    if (safePrimary) {
      let drawnPrimary = safePrimary;
      if (primaryWidth > maxLeftWidth) {
        drawnPrimary =
          wrapPlainText(safePrimary, bold, BODY_SIZE, maxLeftWidth)[0] ?? "";
      }
      page.drawText(drawnPrimary, {
        x: MARGIN_X,
        y: baselineY,
        size: BODY_SIZE,
        font: bold,
        color: COLOR_BLACK,
      });

      const actualPrimaryWidth = bold.widthOfTextAtSize(drawnPrimary, BODY_SIZE);
      const remainingWidth = maxLeftWidth - actualPrimaryWidth;
      if (safeSecondary && remainingWidth > 18) {
        const fittedSecondary =
          secondaryFont.widthOfTextAtSize(safeSecondary, BODY_SIZE) <=
          remainingWidth
            ? safeSecondary
            : wrapPlainText(
                safeSecondary,
                secondaryFont,
                BODY_SIZE,
                remainingWidth
              )[0] ?? "";
        if (fittedSecondary) {
          page.drawText(fittedSecondary, {
            x: MARGIN_X + actualPrimaryWidth,
            y: baselineY,
            size: BODY_SIZE,
            font: secondaryFont,
            color: secondaryColor,
          });
        }
      }
    } else if (safeSecondary) {
      const fittedSecondary =
        wrapPlainText(safeSecondary, secondaryFont, BODY_SIZE, maxLeftWidth)[0] ??
        "";
      page.drawText(fittedSecondary, {
        x: MARGIN_X,
        y: baselineY,
        size: BODY_SIZE,
        font: secondaryFont,
        color: secondaryColor,
      });
    }

    cursorY -= 12.2;
  }

  function drawStandardEntry({
    primaryLeft,
    secondaryLeft,
    secondaryColor,
    secondaryBold,
    dateRange,
    role,
    description,
    bullets,
    isLast,
  }: {
    primaryLeft: string;
    secondaryLeft: string;
    secondaryColor: ReturnType<typeof rgb>;
    secondaryBold: boolean;
    dateRange: string;
    role?: string;
    description?: string;
    bullets: string[];
    isLast: boolean;
  }) {
    const minEntryHeight =
      12.2 +
      (role?.trim() ? 12 : 0) +
      (description?.trim() ? DESC_LINE_HEIGHT : 0) +
      (bullets.length > 0 ? BULLET_LINE_HEIGHT : 0);
    ensureSpace(Math.min(minEntryHeight, 68));

    drawEntryHeader({
      primaryLeft,
      secondaryLeft,
      secondaryColor,
      secondaryBold,
      dateRange,
    });

    if (role?.trim()) {
      const roleLines = wrapPlainText(role.trim(), italic, BODY_SIZE, CONTENT_WIDTH);
      for (const line of roleLines) {
        ensureSpace(12);
        const lineBaseline = cursorY - BODY_SIZE * 0.78;
        page.drawText(line, {
          x: MARGIN_X,
          y: lineBaseline,
          size: BODY_SIZE,
          font: italic,
          color: COLOR_BLACK,
        });
        cursorY -= 12;
      }
    }

    if (description?.trim()) {
      const descLines = wrapPlainText(
        description.trim(),
        regular,
        BODY_SIZE,
        CONTENT_WIDTH
      );
      for (const line of descLines) {
        ensureSpace(DESC_LINE_HEIGHT);
        const baselineY = cursorY - BODY_SIZE * 0.78;
        page.drawText(line, {
          x: MARGIN_X,
          y: baselineY,
          size: BODY_SIZE,
          font: regular,
          color: COLOR_GRAY,
        });
        cursorY -= DESC_LINE_HEIGHT;
      }
      cursorY -= 2;
    }

    if (bullets.length > 0) {
      drawBullets(bullets);
    }

    if (!isLast) {
      cursorY -= ENTRY_GAP;
    }
  }

  // ---- HEADER ----
  const upperName = sanitizeForWinAnsi(
    data.header.fullName.trim().toUpperCase() || "YOUR NAME"
  );
  const nameBaseline = cursorY - NAME_SIZE * 0.8;
  page.drawText(upperName, {
    x: MARGIN_X,
    y: nameBaseline,
    size: NAME_SIZE,
    font: bold,
    color: COLOR_BLACK,
  });
  cursorY -= NAME_LINE_HEIGHT + 1.5;

  // Contact bar with clickable URI link annotations
  const contactSegments = buildContactSegments(data);
  if (contactSegments.length > 0) {
    const separator = " | ";
    const sepWidth = regular.widthOfTextAtSize(separator, BODY_SIZE);
    let lineX = MARGIN_X;
    let baselineY = cursorY - BODY_SIZE * 0.78;

    contactSegments.forEach((seg, index) => {
      const safeText = sanitizeForWinAnsi(seg.text);
      const segWidth = regular.widthOfTextAtSize(safeText, BODY_SIZE);
      const needsSep = index > 0;
      const neededWidth = (needsSep ? sepWidth : 0) + segWidth;

      if (lineX > MARGIN_X && lineX - MARGIN_X + neededWidth > CONTENT_WIDTH) {
        cursorY -= CONTACT_LINE_HEIGHT;
        lineX = MARGIN_X;
        baselineY = cursorY - BODY_SIZE * 0.78;
      } else if (needsSep) {
        page.drawText(separator, {
          x: lineX,
          y: baselineY,
          size: BODY_SIZE,
          font: regular,
          color: COLOR_GRAY,
        });
        lineX += sepWidth;
      }

      page.drawText(safeText, {
        x: lineX,
        y: baselineY,
        size: BODY_SIZE,
        font: regular,
        color: COLOR_GRAY,
      });

      if (seg.href) {
        addUriLinkAnnotation(
          pdfDoc,
          page,
          [lineX, baselineY - 2, lineX + segWidth, baselineY + BODY_SIZE],
          seg.href
        );
      }

      lineX += segWidth;
    });

    cursorY -= CONTACT_LINE_HEIGHT;
  }

  // Location line
  if (data.header.location.trim()) {
    const locationLines = wrapPlainText(
      data.header.location.trim(),
      regular,
      BODY_SIZE,
      CONTENT_WIDTH
    );
    for (const line of locationLines) {
      const baselineY = cursorY - BODY_SIZE * 0.78;
      page.drawText(line, {
        x: MARGIN_X,
        y: baselineY,
        size: BODY_SIZE,
        font: regular,
        color: COLOR_GRAY,
      });
      cursorY -= CONTACT_LINE_HEIGHT;
    }
  }

  // Summary paragraph
  if (data.header.summary.trim()) {
    cursorY -= 4;
    const summaryLines = wrapPlainText(
      data.header.summary.trim(),
      regular,
      BODY_SIZE,
      CONTENT_WIDTH
    );
    for (const line of summaryLines) {
      ensureSpace(SUMMARY_LINE_HEIGHT);
      const baselineY = cursorY - BODY_SIZE * 0.78;
      page.drawText(line, {
        x: MARGIN_X,
        y: baselineY,
        size: BODY_SIZE,
        font: regular,
        color: COLOR_BLACK,
      });
      cursorY -= SUMMARY_LINE_HEIGHT;
    }
  }

  // ---- 1. EDUCATION LEVEL ----
  const visibleEducation = data.education.filter((entry) => entry.included);
  if (data.sectionVisibility.education && visibleEducation.length > 0) {
    drawSectionHeading("Education Level", 48);
    visibleEducation.forEach((entry, index) => {
      drawStandardEntry({
        primaryLeft: entry.institution,
        secondaryLeft: entry.location.trim() ? ` - ${entry.location.trim()}` : "",
        secondaryColor: COLOR_GRAY,
        secondaryBold: false,
        dateRange: entry.dateRange,
        role: entry.degree,
        bullets: entry.bullets.filter((b) => b.included).map((b) => b.text),
        isLast: index === visibleEducation.length - 1,
      });
    });
  }

  // ---- 2. WORK EXPERIENCES ----
  const visibleWork = data.workExperiences.filter((entry) => entry.included);
  if (data.sectionVisibility.work && visibleWork.length > 0) {
    drawSectionHeading("Work Experiences", 54);
    visibleWork.forEach((entry, index) => {
      drawStandardEntry({
        primaryLeft: entry.organization,
        secondaryLeft: entry.location.trim() ? ` - ${entry.location.trim()}` : "",
        secondaryColor: COLOR_GRAY,
        secondaryBold: false,
        dateRange: entry.dateRange,
        role: entry.role,
        description: entry.description,
        bullets: entry.bullets.filter((b) => b.included).map((b) => b.text),
        isLast: index === visibleWork.length - 1,
      });
    });
  }

  // ---- 3. PROJECTS ----
  const visibleFeaturedProjects = data.featuredProjects.filter(
    (entry) => entry.included
  );
  if (data.sectionVisibility.projects && visibleFeaturedProjects.length > 0) {
    drawSectionHeading("Projects", 48);
    visibleFeaturedProjects.forEach((entry, index) => {
      drawStandardEntry({
        primaryLeft: entry.title,
        secondaryLeft: entry.subtitle.trim() ? ` | ${entry.subtitle.trim()}` : "",
        secondaryColor: COLOR_BLACK,
        secondaryBold: true,
        dateRange: entry.dateRange,
        description: entry.description,
        bullets: entry.bullets.filter((b) => b.included).map((b) => b.text),
        isLast: index === visibleFeaturedProjects.length - 1,
      });
    });
  }

  // ---- 4. ORGANISATIONAL EXPERIENCE ----
  const visibleOrgs = data.organisations.filter((entry) => entry.included);
  if (data.sectionVisibility.organisation && visibleOrgs.length > 0) {
    drawSectionHeading("Organisational Experience", 48);
    visibleOrgs.forEach((entry, index) => {
      drawStandardEntry({
        primaryLeft: entry.organization,
        secondaryLeft: entry.location.trim() ? ` - ${entry.location.trim()}` : "",
        secondaryColor: COLOR_GRAY,
        secondaryBold: false,
        dateRange: entry.dateRange,
        role: entry.role,
        description: entry.description,
        bullets: entry.bullets.filter((b) => b.included).map((b) => b.text),
        isLast: index === visibleOrgs.length - 1,
      });
    });
  }

  // ---- 5. SKILLS, ACHIEVEMENTS & OTHER EXPERIENCE ----
  const compactProjectsText = buildCompactProjectsLine(data.compactProjects);
  const hardSkillsText = data.hardSkills
    .map((s) => s.trim())
    .filter(Boolean)
    .join(", ");
  const certificationsText = buildCertificationsLine(data.certifications);
  const customRows = data.customOtherRows.filter(
    (row) => row.included && (row.label.trim() || row.content.trim())
  );

  const bottomRows: { label: string; content: string }[] = [];
  if (compactProjectsText) {
    bottomRows.push({ label: "Projects:", content: compactProjectsText });
  }
  if (hardSkillsText) {
    bottomRows.push({ label: "Hard Skills:", content: hardSkillsText });
  }
  if (certificationsText) {
    bottomRows.push({ label: "Certification:", content: certificationsText });
  }
  for (const row of customRows) {
    const label = row.label.trim();
    bottomRows.push({
      label: label ? (label.endsWith(":") ? label : `${label}:`) : "",
      content: row.content.trim(),
    });
  }

  if (data.sectionVisibility.skillsAndOther && bottomRows.length > 0) {
    drawSectionHeading("Skills, Achievements & Other Experience", 32);
    const maxBulletWidth = CONTENT_WIDTH - BULLET_INDENT;

    for (const row of bottomRows) {
      const wrappedLines = wrapBoldPrefixRuns(
        row.label,
        row.content,
        bold,
        regular,
        BODY_SIZE,
        maxBulletWidth
      );

      wrappedLines.forEach((runs, lineIndex) => {
        ensureSpace(BULLET_LINE_HEIGHT);
        const baselineY = cursorY - BODY_SIZE * 0.78;

        if (lineIndex === 0) {
          page.drawCircle({
            x: MARGIN_X + 4,
            y: baselineY + BODY_SIZE * 0.34,
            size: BULLET_RADIUS,
            color: COLOR_BLACK,
          });
        }

        let x = MARGIN_X + BULLET_INDENT;
        for (const run of runs) {
          const font = run.bold ? bold : regular;
          page.drawText(run.text, {
            x,
            y: baselineY,
            size: BODY_SIZE,
            font,
            color: COLOR_BLACK,
          });
          x += font.widthOfTextAtSize(run.text, BODY_SIZE);
        }

        cursorY -= BULLET_LINE_HEIGHT;
      });
      cursorY -= BULLET_GAP + 0.5;
    }
  }

  const bytes = await pdfDoc.save();
  return { bytes, pageCount: pdfDoc.getPageCount() };
}
