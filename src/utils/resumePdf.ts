import { jsPDF } from 'jspdf';
import { PERSONAL_INFO } from '../data/portfolioData';
import {
  PROFESSIONAL_SUMMARY,
  EDUCATION,
  SKILLS,
  RESUME_PROJECTS,
  CERTIFICATIONS,
} from '../data/resumeData';

interface PdfLayoutMetrics {
  sectionGap: number;
  educationItemGap: number;
  projectItemGap: number;
  certificationItemGap: number;
  skillRowGap: number;
}

const PAGE_WIDTH = 210; // A4 portrait width in mm
const PAGE_HEIGHT = 297; // A4 portrait height in mm
const MARGIN_TOP = 12.5;
const MARGIN_BOTTOM = 12.5;
const MARGIN_LEFT = 14;
const MARGIN_RIGHT = 14;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT; // 182 mm
const RIGHT_EDGE = PAGE_WIDTH - MARGIN_RIGHT; // 196 mm
const USABLE_HEIGHT = PAGE_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM; // 272 mm

const COLORS = {
  ink: [15, 23, 42] as const, // #0f172a
  body: [51, 65, 85] as const, // #334155
  muted: [71, 85, 105] as const, // #475569
  accent: [2, 132, 199] as const, // #0284c7
  link: [37, 99, 235] as const, // #2563eb
  rule: [203, 213, 225] as const, // #cbd5e1
  github: [24, 23, 23] as const, // #181717
  linkedin: [10, 102, 194] as const, // #0A66C2
};

const PT_TO_MM = 25.4 / 72;

// Exact official GitHub Octocat SVG path (24x24 viewBox)
const GITHUB_SVG_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

function drawFilledSvgPath(
  doc: jsPDF,
  pathData: string,
  originX: number,
  originY: number,
  sizeMm: number,
  viewBox = 24
): void {
  const scale = sizeMm / viewBox;
  const tokens = pathData.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g);
  if (!tokens) return;

  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;

  const nextNum = () => parseFloat(tokens[i++]);
  const isNum = (tok?: string) => tok !== undefined && !/^[a-zA-Z]$/.test(tok);

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }

    switch (cmd) {
      case 'M': {
        cx = nextNum();
        cy = nextNum();
        sx = cx;
        sy = cy;
        doc.moveTo(originX + cx * scale, originY + cy * scale);
        cmd = 'L';
        break;
      }
      case 'm': {
        cx += nextNum();
        cy += nextNum();
        sx = cx;
        sy = cy;
        doc.moveTo(originX + cx * scale, originY + cy * scale);
        cmd = 'l';
        break;
      }
      case 'L': {
        cx = nextNum();
        cy = nextNum();
        doc.lineTo(originX + cx * scale, originY + cy * scale);
        break;
      }
      case 'l': {
        cx += nextNum();
        cy += nextNum();
        doc.lineTo(originX + cx * scale, originY + cy * scale);
        break;
      }
      case 'C': {
        const x1 = nextNum();
        const y1 = nextNum();
        const x2 = nextNum();
        const y2 = nextNum();
        cx = nextNum();
        cy = nextNum();
        doc.curveTo(
          originX + x1 * scale,
          originY + y1 * scale,
          originX + x2 * scale,
          originY + y2 * scale,
          originX + cx * scale,
          originY + cy * scale
        );
        break;
      }
      case 'c': {
        const dx1 = nextNum();
        const dy1 = nextNum();
        const dx2 = nextNum();
        const dy2 = nextNum();
        const dx = nextNum();
        const dy = nextNum();
        doc.curveTo(
          originX + (cx + dx1) * scale,
          originY + (cy + dy1) * scale,
          originX + (cx + dx2) * scale,
          originY + (cy + dy2) * scale,
          originX + (cx + dx) * scale,
          originY + (cy + dy) * scale
        );
        cx += dx;
        cy += dy;
        break;
      }
      case 'Z':
      case 'z': {
        cx = sx;
        cy = sy;
        doc.close();
        if (!isNum(tokens[i])) cmd = '';
        break;
      }
      default: {
        i++;
        break;
      }
    }
  }

  doc.fill();
}

function drawMailIcon(doc: jsPDF, x: number, y: number, s: number): void {
  doc.setDrawColor(...COLORS.muted);
  doc.setLineWidth(0.28);
  doc.roundedRect(x, y + 0.14 * s, s, 0.72 * s, 0.12 * s, 0.12 * s, 'S');
  doc.line(x + 0.08 * s, y + 0.25 * s, x + 0.5 * s, y + 0.55 * s);
  doc.line(x + 0.5 * s, y + 0.55 * s, x + 0.92 * s, y + 0.25 * s);
}

function drawMapPinIcon(doc: jsPDF, x: number, y: number, s: number): void {
  doc.setDrawColor(...COLORS.muted);
  doc.setLineWidth(0.28);
  const cx = x + 0.5 * s;
  const topY = y + 0.06 * s;
  const cy = y + 0.40 * s;
  const r = 0.34 * s;
  const tipY = y + 0.94 * s;

  doc.moveTo(cx, tipY);
  doc.curveTo(cx - r * 0.55, y + 0.68 * s, cx - r, cy + r * 0.4, cx - r, cy);
  doc.curveTo(cx - r, topY, cx + r, topY, cx + r, cy);
  doc.curveTo(cx + r, cy + r * 0.4, cx + r * 0.55, y + 0.68 * s, cx, tipY);
  doc.stroke();

  doc.circle(cx, cy, 0.12 * s, 'S');
}

function drawGithubIcon(doc: jsPDF, x: number, y: number, s: number): void {
  doc.setFillColor(...COLORS.github);
  drawFilledSvgPath(doc, GITHUB_SVG_PATH, x, y, s, 24);
}

function drawLinkedInIcon(doc: jsPDF, x: number, y: number, s: number): void {
  doc.setFillColor(...COLORS.linkedin);
  doc.roundedRect(x, y, s, s, 0.16 * s, 0.16 * s, 'F');

  doc.setFillColor(255, 255, 255);
  doc.circle(x + 0.26 * s, y + 0.27 * s, 0.065 * s, 'F');
  doc.rect(x + 0.20 * s, y + 0.39 * s, 0.12 * s, 0.39 * s, 'F');

  doc.rect(x + 0.42 * s, y + 0.39 * s, 0.11 * s, 0.39 * s, 'F');
  doc.moveTo(x + 0.52 * s, y + 0.46 * s);
  doc.curveTo(
    x + 0.57 * s,
    y + 0.37 * s,
    x + 0.78 * s,
    y + 0.37 * s,
    x + 0.79 * s,
    y + 0.52 * s
  );
  doc.lineTo(x + 0.79 * s, y + 0.78 * s);
  doc.lineTo(x + 0.67 * s, y + 0.78 * s);
  doc.lineTo(x + 0.67 * s, y + 0.55 * s);
  doc.curveTo(
    x + 0.67 * s,
    y + 0.47 * s,
    x + 0.53 * s,
    y + 0.47 * s,
    x + 0.53 * s,
    y + 0.55 * s
  );
  doc.close();
  doc.fill();
}

/**
 * Wraps a contact value (such as a long URL) across lines cleanly at slash/hyphen
 * boundaries when it does not fit inside the remaining column width.
 */
function wrapContactValue(
  doc: jsPDF,
  value: string,
  firstLineMaxWidth: number,
  nextLineMaxWidth: number
): string[] {
  if (doc.getTextWidth(value) <= firstLineMaxWidth) {
    return [value];
  }

  // Split cleanly after '/' tokens when possible (e.g. https://www.linkedin.com/in/ | sai-kiran-kotla-...)
  const slashParts = value.split(/(?<=\/)/);
  if (slashParts.length > 1) {
    const lines: string[] = [];
    let current = '';

    for (const part of slashParts) {
      const limit = lines.length === 0 ? firstLineMaxWidth : nextLineMaxWidth;
      if (current && doc.getTextWidth(current + part) > limit) {
        lines.push(current);
        current = part;
      } else {
        current += part;
      }
    }
    if (current) lines.push(current);

    if (lines.every((l, idx) => doc.getTextWidth(l) <= (idx === 0 ? firstLineMaxWidth : nextLineMaxWidth))) {
      return lines;
    }
  }

  // Fallback character-safe wrapping via jsPDF
  const firstWrapped: string[] = doc.splitTextToSize(value, firstLineMaxWidth);
  if (firstWrapped.length <= 1) return firstWrapped;
  const restText = value.slice(firstWrapped[0].length);
  const restWrapped: string[] = doc.splitTextToSize(restText, nextLineMaxWidth);
  return [firstWrapped[0], ...restWrapped];
}

function measureOrRenderResume(
  doc: jsPDF,
  metrics: PdfLayoutMetrics,
  render: boolean,
  fontScale = 1
): number {
  const fs = (pt: number) => pt * fontScale;
  const lh = (pt: number, factor = 1.38) => fs(pt) * PT_TO_MM * factor;

  let y = MARGIN_TOP;

  // Helper to draw a subtle blue-accented section heading with full-width rule
  const drawSectionHeading = (title: string) => {
    const headingPt = fs(9.8);
    const baselineOffset = headingPt * PT_TO_MM * 0.85;

    if (render) {
      doc.setFillColor(...COLORS.accent);
      doc.rect(MARGIN_LEFT, y + 0.3, 1.1, baselineOffset - 0.1, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(headingPt);
      doc.setTextColor(...COLORS.ink);
      doc.text(title, MARGIN_LEFT + 3.2, y + baselineOffset);

      doc.setDrawColor(...COLORS.rule);
      doc.setLineWidth(0.3);
      doc.line(MARGIN_LEFT, y + baselineOffset + 1.8, RIGHT_EDGE, y + baselineOffset + 1.8);
    }

    y += baselineOffset + 4.6 * fontScale;
  };

  // =========================================================
  // 1. HEADER (PROMINENT NAME ONLY) & 2-COLUMN CONTACT GRID
  // =========================================================
  const namePt = fs(22);
  const contactPt = fs(9.0);
  const iconSize = 3.3 * fontScale;
  const iconTextGap = 2.0 * fontScale;
  const labelValueGap = 1.5 * fontScale;

  const nameBaseline = y + namePt * PT_TO_MM * 0.74;

  if (render) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(namePt);
    doc.setTextColor(...COLORS.ink);
    doc.text(PERSONAL_INFO.name, MARGIN_LEFT, nameBaseline);
  }

  interface ContactItemSpec {
    kind: 'email' | 'location' | 'github' | 'linkedin';
    label: string;
    value: string;
    url?: string;
    span?: 1 | 2;
  }

  const contactGrid: ContactItemSpec[][] = [
    [
      {
        kind: 'email',
        label: 'Email:',
        value: PERSONAL_INFO.email,
        url: `mailto:${PERSONAL_INFO.email}`,
      },
      {
        kind: 'location',
        label: 'Location:',
        value: PERSONAL_INFO.location,
      },
    ],
    [
      {
        kind: 'github',
        label: 'GitHub:',
        value: PERSONAL_INFO.githubUrl,
        url: PERSONAL_INFO.githubUrl,
      },
      {
        kind: 'linkedin',
        label: 'LinkedIn:',
        value: PERSONAL_INFO.linkedinUrl,
        url: PERSONAL_INFO.linkedinUrl,
      },
    ],
  ];

  // Balanced 2-column layout: 7.5mm (~28px) horizontal gap, 3.2mm (~12px) vertical gap
  const colGap = 7.5;
  const colWidth = (CONTENT_WIDTH - colGap) / 2; // 87.25 mm
  const colPositions = [MARGIN_LEFT, MARGIN_LEFT + colWidth + colGap];

  const contactLineStep = lh(contactPt, 1.40);
  const rowGap = 3.2 * fontScale;
  let gridTopY = nameBaseline + 5.2 * fontScale;

  contactGrid.forEach((row) => {
    let maxLinesInRow = 1;

    row.forEach((item, colIdx) => {
      const colX = colPositions[colIdx];
      const itemWidth = item.span === 2 ? CONTENT_WIDTH : colWidth;
      const textStartX = colX + iconSize + iconTextGap;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(contactPt);
      const labelW = doc.getTextWidth(item.label);

      const valueStartX = textStartX + labelW + labelValueGap;
      const firstLineMaxWidth = colX + itemWidth - valueStartX;
      const nextLineMaxWidth = colX + itemWidth - textStartX;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(contactPt);
      const wrappedValueLines = wrapContactValue(
        doc,
        item.value,
        firstLineMaxWidth,
        nextLineMaxWidth
      );

      maxLinesInRow = Math.max(maxLinesInRow, wrappedValueLines.length);

      if (render) {
        const baseline = gridTopY + contactPt * PT_TO_MM * 0.75;
        const iconTop = baseline - iconSize + 0.55 * fontScale;

        if (item.kind === 'email') drawMailIcon(doc, colX, iconTop, iconSize);
        else if (item.kind === 'location') drawMapPinIcon(doc, colX, iconTop, iconSize);
        else if (item.kind === 'github') drawGithubIcon(doc, colX, iconTop, iconSize);
        else drawLinkedInIcon(doc, colX, iconTop, iconSize);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(contactPt);
        doc.setTextColor(...COLORS.ink);
        doc.text(item.label, textStartX, baseline);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(contactPt);

        wrappedValueLines.forEach((lineText, lineIdx) => {
          const lineX = lineIdx === 0 ? valueStartX : textStartX;
          const lineY = baseline + lineIdx * contactLineStep;

          if (item.url) {
            doc.setTextColor(...COLORS.link);
            doc.textWithLink(lineText, lineX, lineY, { url: item.url });
          } else {
            doc.setTextColor(...COLORS.body);
            doc.text(lineText, lineX, lineY);
          }
        });
      }
    });

    gridTopY += maxLinesInRow * contactLineStep + rowGap;
  });

  const headerBottom = gridTopY - rowGap + 2.8 * fontScale;
  if (render) {
    doc.setDrawColor(...COLORS.rule);
    doc.setLineWidth(0.4);
    doc.line(MARGIN_LEFT, headerBottom, RIGHT_EDGE, headerBottom);

    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.7);
    doc.line(MARGIN_LEFT, headerBottom, MARGIN_LEFT + 38, headerBottom);
  }

  y = headerBottom + metrics.sectionGap;

  // =========================================================
  // 2. PROFESSIONAL SUMMARY
  // =========================================================
  drawSectionHeading('PROFESSIONAL SUMMARY');

  const bodyPt = fs(9.5);
  const bodyStep = lh(bodyPt, 1.42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(bodyPt);

  const summaryLines: string[] = doc.splitTextToSize(PROFESSIONAL_SUMMARY, CONTENT_WIDTH);
  if (render) {
    doc.setTextColor(...COLORS.body);
    summaryLines.forEach((line, index) => {
      doc.text(line, MARGIN_LEFT, y + bodyPt * PT_TO_MM * 0.75 + index * bodyStep);
    });
  }
  y += summaryLines.length * bodyStep;

  y += metrics.sectionGap;

  // =========================================================
  // 3. EDUCATION
  // =========================================================
  drawSectionHeading('EDUCATION');

  const eduTitlePt = fs(9.8);
  const eduSubPt = fs(9.2);
  const eduRow1Step = lh(eduTitlePt, 1.32);
  const eduRow2Step = lh(eduSubPt, 1.32);

  EDUCATION.forEach((item, index) => {
    const row1Baseline = y + eduTitlePt * PT_TO_MM * 0.75;
    const row2Baseline = row1Baseline + eduRow1Step;

    if (render) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(eduTitlePt);
      doc.setTextColor(...COLORS.ink);
      doc.text(item.qualification, MARGIN_LEFT, row1Baseline);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(eduSubPt);
      doc.setTextColor(...COLORS.muted);
      const durationW = doc.getTextWidth(item.duration);
      doc.text(item.duration, RIGHT_EDGE - durationW, row1Baseline);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(eduSubPt);
      doc.setTextColor(...COLORS.body);
      doc.text(item.institution, MARGIN_LEFT, row2Baseline);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(eduSubPt);
      doc.setTextColor(...COLORS.body);
      const scoreW = doc.getTextWidth(item.score);
      doc.text(item.score, RIGHT_EDGE - scoreW, row2Baseline);
    }

    y += eduRow1Step + eduRow2Step;
    if (index < EDUCATION.length - 1) {
      y += metrics.educationItemGap;
    }
  });

  y += metrics.sectionGap;

  // =========================================================
  // 4. TECHNICAL SKILLS
  // =========================================================
  drawSectionHeading('TECHNICAL SKILLS');

  const skillPt = fs(9.4);
  const skillStep = lh(skillPt, 1.38);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(skillPt);
  const maxSkillLabelWidth = SKILLS.reduce(
    (maxWidth, skill) => Math.max(maxWidth, doc.getTextWidth(skill.category)),
    0
  );
  const skillLabelWidth = Math.max(31 * fontScale, maxSkillLabelWidth + 3.5 * fontScale);
  const skillValueX = MARGIN_LEFT + skillLabelWidth;
  const skillValueMaxWidth = RIGHT_EDGE - skillValueX;

  SKILLS.forEach((skill, index) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(skillPt);
    const wrappedValues: string[] = doc.splitTextToSize(skill.value, skillValueMaxWidth);
    const baseline = y + skillPt * PT_TO_MM * 0.75;

    if (render) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(skillPt);
      doc.setTextColor(...COLORS.ink);
      doc.text(skill.category, MARGIN_LEFT, baseline);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(skillPt);
      doc.setTextColor(...COLORS.body);
      wrappedValues.forEach((line, lineIdx) => {
        doc.text(line, skillValueX, baseline + lineIdx * skillStep);
      });
    }

    y += wrappedValues.length * skillStep;
    if (index < SKILLS.length - 1) {
      y += metrics.skillRowGap;
    }
  });

  y += metrics.sectionGap;

  // =========================================================
  // 5. PROJECTS
  // =========================================================
  drawSectionHeading('PROJECTS');

  const projTitlePt = fs(9.9);
  const projTechPt = fs(9.2);
  const projBulletPt = fs(9.35);
  const projHeaderStep = lh(projTitlePt, 1.34);
  const projBulletStep = lh(projBulletPt, 1.38);
  const bulletIndent = 3.6;
  const bulletTextX = MARGIN_LEFT + bulletIndent + 3.0;
  const bulletWrapWidth = RIGHT_EDGE - bulletTextX;

  RESUME_PROJECTS.forEach((project, projIdx) => {
    const titleBaseline = y + projTitlePt * PT_TO_MM * 0.75;

    if (render) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(projTitlePt);
      doc.setTextColor(...COLORS.ink);
      doc.text(project.title, MARGIN_LEFT, titleBaseline);
      const titleW = doc.getTextWidth(project.title);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(projTechPt);
      doc.setTextColor(...COLORS.muted);
      const sep = '  |  ';
      doc.text(sep, MARGIN_LEFT + titleW, titleBaseline);
      const sepW = doc.getTextWidth(sep);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(projTechPt);
      doc.setTextColor(...COLORS.accent);
      doc.text(project.technologies, MARGIN_LEFT + titleW + sepW, titleBaseline);
    }

    y += projHeaderStep + 0.4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(projBulletPt);

    project.descriptions.forEach((desc) => {
      const lines: string[] = doc.splitTextToSize(desc, bulletWrapWidth);
      const base = y + projBulletPt * PT_TO_MM * 0.75;

      if (render) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...COLORS.accent);
        doc.text('\u2022', MARGIN_LEFT + bulletIndent, base);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...COLORS.body);
        lines.forEach((line, lineIdx) => {
          doc.text(line, bulletTextX, base + lineIdx * projBulletStep);
        });
      }

      y += lines.length * projBulletStep;
    });

    const ghPrefix = 'GitHub: ';
    const ghBase = y + projBulletPt * PT_TO_MM * 0.75;
    if (render) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(projBulletPt);
      doc.setTextColor(...COLORS.accent);
      doc.text('\u2022', MARGIN_LEFT + bulletIndent, ghBase);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...COLORS.ink);
      doc.text(ghPrefix, bulletTextX, ghBase);
      const prefixW = doc.getTextWidth(ghPrefix);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLORS.link);
      doc.textWithLink(project.github, bulletTextX + prefixW, ghBase, {
        url: project.github,
      });
    }
    y += projBulletStep;

    if (projIdx < RESUME_PROJECTS.length - 1) {
      y += metrics.projectItemGap;
    }
  });

  y += metrics.sectionGap;

  // =========================================================
  // 6. CERTIFICATIONS
  // =========================================================
  drawSectionHeading('CERTIFICATIONS');

  const certPt = fs(9.35);
  const certStep = lh(certPt, 1.38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(certPt);

  CERTIFICATIONS.forEach((cert, certIdx) => {
    const lines: string[] = doc.splitTextToSize(cert, bulletWrapWidth);
    const base = y + certPt * PT_TO_MM * 0.75;

    if (render) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...COLORS.accent);
      doc.text('\u2022', MARGIN_LEFT + bulletIndent, base);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLORS.body);
      lines.forEach((line, lineIdx) => {
        doc.text(line, bulletTextX, base + lineIdx * certStep);
      });
    }

    y += lines.length * certStep;
    if (certIdx < CERTIFICATIONS.length - 1) {
      y += metrics.certificationItemGap;
    }
  });

  return y - MARGIN_TOP;
}

export function buildResumePdfDoc(): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.setProperties({
    title: `${PERSONAL_INFO.name} - Resume`,
    subject: `${PERSONAL_INFO.name} Resume`,
    author: PERSONAL_INFO.name,
    creator: 'Resume Builder',
  });

  const baseMetrics: PdfLayoutMetrics = {
    sectionGap: 3.8,
    educationItemGap: 1.7,
    projectItemGap: 2.0,
    certificationItemGap: 0.5,
    skillRowGap: 0.5,
  };

  let fontScale = 1;
  let measuredHeight = measureOrRenderResume(doc, baseMetrics, false, fontScale);

  if (measuredHeight > USABLE_HEIGHT) {
    fontScale = Math.max(0.84, (USABLE_HEIGHT / measuredHeight) * 0.985);
    measuredHeight = measureOrRenderResume(doc, baseMetrics, false, fontScale);
  }

  const remainingSpace = Math.max(0, USABLE_HEIGHT - measuredHeight);
  const balancedMetrics: PdfLayoutMetrics = {
    sectionGap: baseMetrics.sectionGap + (remainingSpace * 0.56) / 5,
    educationItemGap: baseMetrics.educationItemGap + (remainingSpace * 0.12) / 2,
    projectItemGap: baseMetrics.projectItemGap + (remainingSpace * 0.16) / 2,
    certificationItemGap: baseMetrics.certificationItemGap + (remainingSpace * 0.10) / Math.max(1, CERTIFICATIONS.length - 1),
    skillRowGap: baseMetrics.skillRowGap + (remainingSpace * 0.06) / Math.max(1, SKILLS.length - 1),
  };

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F');

  measureOrRenderResume(doc, balancedMetrics, true, fontScale);

  return doc;
}

export const PUBLIC_RESUME_FILENAME = 'Resume_Public.pdf';

export function getPublicResumeUrl(): string {
  const baseUrl = import.meta.env?.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${PUBLIC_RESUME_FILENAME}`;
}

function isPdfBinary(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 100) return false;
  const header = new TextDecoder('ascii').decode(new Uint8Array(buffer.slice(0, 5)));
  return header === '%PDF-';
}

export async function fetchVerifiedPublicResume(): Promise<{
  blob: Blob;
  staticVerified: boolean;
}> {
  const url = getPublicResumeUrl();

  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (response.ok) {
      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      const buffer = await response.arrayBuffer();
      if (isPdfBinary(buffer) && !contentType.includes('text/html')) {
        return {
          blob: new Blob([buffer], { type: 'application/pdf' }),
          staticVerified: true,
        };
      }
    }
  } catch {
    // Fall back to client-generated public resume PDF blob below
  }

  const generatedBlob = buildResumePdfDoc().output('blob');
  return {
    blob: new Blob([generatedBlob], { type: 'application/pdf' }),
    staticVerified: false,
  };
}

export async function downloadPublicResume(): Promise<void> {
  const { blob } = await fetchVerifiedPublicResume();
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = PUBLIC_RESUME_FILENAME;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}

export function downloadResumePdf(): void {
  const doc = buildResumePdfDoc();
  doc.save(PUBLIC_RESUME_FILENAME);
}
