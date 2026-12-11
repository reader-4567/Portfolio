import React, { useEffect, useState } from 'react';
import { PERSONAL_INFO } from '../../data/portfolioData';
import {
  PROFESSIONAL_SUMMARY,
  EDUCATION,
  SKILLS,
  RESUME_PROJECTS,
  CERTIFICATIONS,
} from '../../data/resumeData';
import {
  downloadPublicResume,
  fetchVerifiedPublicResume,
  getPublicResumeUrl,
} from '../../utils/resumePdf';
import { useTheme } from '../../context/ThemeContext';
import {
  Download,
  Printer,
  Terminal,
  MapPin,
  Mail,
  ExternalLink,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';

const GITHUB_ICON_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

const GitHubBrandIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width={13}
    height={13}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path d={GITHUB_ICON_PATH} />
  </svg>
);

const LinkedInBrandIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width={13}
    height={13}
    viewBox="0 0 24 24"
    fill="none"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect width="24" height="24" rx="4" fill="#0A66C2" />
    <path
      d="M7.05 9.65H4.42V19.1H7.05V9.65ZM5.74 4.89C4.89 4.89 4.21 5.58 4.21 6.42C4.21 7.26 4.89 7.95 5.74 7.95C6.58 7.95 7.27 7.26 7.27 6.42C7.27 5.58 6.58 4.89 5.74 4.89ZM19.58 13.52C19.58 10.69 18.07 9.37 16.05 9.37C14.42 9.37 13.69 10.27 13.28 10.91V9.65H10.66C10.7 10.42 10.66 19.1 10.66 19.1H13.28V13.82C13.28 13.54 13.3 13.26 13.39 13.06C13.61 12.5 14.12 11.92 14.98 11.92C16.1 11.92 16.95 12.78 16.95 14.04V19.1H19.58V13.52Z"
      fill="#FFFFFF"
    />
  </svg>
);

function renderWrapSafeUrl(url: string): React.ReactNode {
  const parts = url.split(/(?<=\/)/);
  return parts.map((part, idx) => (
    <React.Fragment key={idx}>
      {part}
      {idx < parts.length - 1 ? <wbr /> : null}
    </React.Fragment>
  ));
}

export const ResumeSection: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [activeTab, setActiveTab] = useState<'sheet' | 'text'>('sheet');
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const publicResumeUrl = getPublicResumeUrl();
  const [viewResumeUrl, setViewResumeUrl] = useState<string>(publicResumeUrl);

  useEffect(() => {
    let active = true;
    let createdBlobUrl: string | null = null;

    const prepareVerifiedPdf = async () => {
      const { blob, staticVerified } = await fetchVerifiedPublicResume();
      if (!active) return;

      const isEmbeddedPreview =
        typeof window !== 'undefined' &&
        (window.self !== window.top || window.location.hostname.endsWith('.run.app'));

      if (!staticVerified || isEmbeddedPreview) {
        createdBlobUrl = URL.createObjectURL(blob);
        setViewResumeUrl(createdBlobUrl);
      } else {
        setViewResumeUrl(publicResumeUrl);
      }
    };

    prepareVerifiedPdf();

    return () => {
      active = false;
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [publicResumeUrl]);

  const handleDownloadResume = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (isDownloadingPdf) return;

    setIsDownloadingPdf(true);
    setPdfError(null);
    try {
      await downloadPublicResume();
    } catch (error) {
      console.error('Resume download error:', error);
      setPdfError('Unable to download Resume_Public.pdf automatically. Please try View Resume or Print Resume.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const ensureSheetRendered = async (): Promise<HTMLElement | null> => {
    if (activeTab !== 'sheet') {
      setActiveTab('sheet');
    }

    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 60;

      const check = () => {
        attempts++;
        const element = document.getElementById('printable-resume');

        if (element && element.offsetHeight > 0) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => resolve(element));
          });
          return;
        }

        if (attempts < maxAttempts) {
          window.setTimeout(check, 25);
        } else {
          resolve(null);
        }
      };

      window.setTimeout(check, 25);
    });
  };

  /* =======================================================
     PRINT RESUME (CLEAN A4 SINGLE-PAGE)
  ======================================================= */

  const handlePrint = async () => {
    setPdfError(null);

    try {
      const element = await ensureSheetRendered();

      if (!element) {
        throw new Error('Resume could not be rendered for printing.');
      }

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      window.print();
    } catch (error) {
      console.error('Print error:', error);

      setPdfError(
        error instanceof Error
          ? error.message
          : 'Unable to open the print dialog.'
      );
    }
  };

  const sectionHeadingClasses = `flex items-center gap-2 text-[11px] sm:text-xs font-mono uppercase tracking-[0.14em] font-bold pb-1.5 mb-2.5 border-b ${
    isDark
      ? 'text-neutral-100 border-neutral-800'
      : 'text-slate-900 border-slate-200'
  }`;

  const accentBarClasses = `inline-block w-[3px] h-3.5 rounded-xs shrink-0 ${
    isDark ? 'bg-cyan-400' : 'bg-sky-600'
  }`;

  return (
    <section
      id="resume"
      className="py-20 relative border-t border-neutral-800/40 dark:border-neutral-800/40"
    >
      <style>{`
        /* ================================================
           PRINT LAYOUT (A4 PORTRAIT, FULL PAGE, SINGLE SHEET)
        ================================================ */

        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm 14mm;
          }

          html,
          body {
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #0f172a !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Remove unrelated chrome and sections from print flow completely */
          header,
          footer,
          .bg-grid-pattern,
          main > section:not(#resume),
          .resume-header-bar,
          .resume-view-switcher,
          .resume-error-banner {
            display: none !important;
          }

          main,
          #resume,
          #resume > div {
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            background: #ffffff !important;
            box-shadow: none !important;
          }

          #printable-resume {
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            width: 100% !important;
            max-width: none !important;
            min-height: 268mm !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: #ffffff !important;
            color: #334155 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            overflow: visible !important;
          }

          #printable-resume .resume-header {
            padding-bottom: 3.2mm !important;
            margin-bottom: 0 !important;
            border-bottom: 0.45mm solid #cbd5e1 !important;
          }

          #printable-resume .resume-header-accent {
            background: #0284c7 !important;
          }

          #printable-resume h3 {
            font-size: 22pt !important;
            line-height: 1.12 !important;
            color: #0f172a !important;
            font-family: Arial, Helvetica, sans-serif !important;
          }

          #printable-resume .resume-contact {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            column-gap: 7.5mm !important;
            row-gap: 3.2mm !important;
            margin-top: 4.5mm !important;
            font-size: 9pt !important;
            line-height: 1.4 !important;
            color: #334155 !important;
            font-family: Arial, Helvetica, sans-serif !important;
          }

          #printable-resume .resume-contact-item {
            gap: 2mm !important;
          }

          #printable-resume .resume-contact-label {
            color: #0f172a !important;
            font-size: 8.9pt !important;
            font-weight: 700 !important;
            margin-right: 1.5mm !important;
          }

          #printable-resume .resume-contact-link {
            color: #2563eb !important;
            font-size: 8.9pt !important;
          }

          #printable-resume .resume-contact-value {
            color: #334155 !important;
            font-size: 8.9pt !important;
          }

          #printable-resume .resume-contact-icon {
            width: 12px !important;
            height: 12px !important;
            margin-top: 2px !important;
          }

          #printable-resume .resume-lucide-icon {
            color: #475569 !important;
          }

          #printable-resume .resume-github-icon {
            color: #181717 !important;
          }

          #printable-resume .resume-section-heading {
            font-size: 9.8pt !important;
            line-height: 1.2 !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
            font-family: Arial, Helvetica, sans-serif !important;
            margin-bottom: 2.2mm !important;
            padding-bottom: 1.2mm !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
          }

          #printable-resume .resume-accent-bar {
            background: #0284c7 !important;
            height: 3.3mm !important;
            width: 1.1mm !important;
          }

          #printable-resume p,
          #printable-resume li,
          #printable-resume span,
          #printable-resume a {
            font-size: 9.2pt !important;
            line-height: 1.38 !important;
            font-family: Arial, Helvetica, sans-serif !important;
          }

          #printable-resume .resume-muted {
            color: #475569 !important;
          }

          #printable-resume .resume-body-text {
            color: #334155 !important;
          }

          #printable-resume .resume-strong-text {
            color: #0f172a !important;
          }

          #printable-resume .resume-tech-text {
            color: #0284c7 !important;
          }

          #printable-resume a {
            color: #2563eb !important;
          }

          .page-break-avoid {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADER */}
        <div className="resume-header-bar flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono tracking-wider mb-3 text-neutral-500">
              <span className="text-neutral-400">06</span>
              <span>//</span>
              <span className="uppercase">CURRICULUM VITAE</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight">
              Resume &amp; Credentials
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className={`px-4 py-2.5 rounded-xl border text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer ${
                isDark
                  ? 'border-neutral-800 hover:bg-neutral-900 text-neutral-300'
                  : 'border-neutral-200 hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <Printer size={14} />
              <span>Print Resume</span>
            </button>

            <a
              href={viewResumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-4 py-2.5 rounded-xl border text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer ${
                isDark
                  ? 'border-neutral-800 hover:bg-neutral-900 text-neutral-300'
                  : 'border-neutral-200 hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              <ExternalLink size={14} />
              <span>View Resume</span>
            </a>

            <a
              href={publicResumeUrl}
              download="Resume_Public.pdf"
              onClick={handleDownloadResume}
              className={`px-5 py-2.5 rounded-xl border text-xs font-mono font-medium flex items-center gap-2 transition-all cursor-pointer ${
                isDark
                  ? 'bg-neutral-100 hover:bg-white text-neutral-950 border-neutral-100'
                  : 'bg-neutral-900 hover:bg-black text-white border-neutral-900'
              }`}
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Preparing PDF...</span>
                </>
              ) : (
                <>
                  <Download size={14} />
                  <span>Download Resume</span>
                </>
              )}
            </a>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {pdfError && (
          <div className="resume-error-banner mb-6 p-4 rounded-xl border border-red-500/40 bg-red-950/20 text-red-300 flex items-start justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{pdfError}</span>
            </div>

            <button
              type="button"
              onClick={() => setPdfError(null)}
              aria-label="Dismiss error"
              className="text-red-400 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* VIEW SWITCHER */}
        <div className="resume-view-switcher flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('sheet')}
            className={`px-4 py-2 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
              activeTab === 'sheet'
                ? isDark
                  ? 'bg-neutral-800 text-cyan-400 font-semibold'
                  : 'bg-neutral-200 text-sky-700 font-semibold'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            Structured Sheet View
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('text')}
            className={`px-4 py-2 rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'text'
                ? isDark
                  ? 'bg-neutral-800 text-cyan-400 font-semibold'
                  : 'bg-neutral-200 text-sky-700 font-semibold'
                : 'text-neutral-500 hover:text-neutral-300'
            }`}
          >
            <Terminal size={12} />
            Plain Text View
          </button>
        </div>

        {/* =================================================
            STRUCTURED A4 RESUME SHEET
        ================================================= */}

        {activeTab === 'sheet' ? (
          <div
            id="printable-resume"
            className={`w-full max-w-[794px] mx-auto md:min-h-[1018px] lg:min-h-[1123px] p-5 sm:p-8 md:px-[52px] md:py-[46px] rounded-xl border shadow-2xl flex flex-col justify-between gap-6 md:gap-5 ${
              isDark
                ? 'bg-neutral-950/95 border-neutral-800 text-neutral-200'
                : 'bg-white border-neutral-300 text-slate-800'
            }`}
          >
            {/* 1. PERSONAL INFORMATION & BALANCED 2-COLUMN CONTACT DETAILS */}
            <div
              className={`resume-header relative pb-4 border-b page-break-avoid ${
                isDark ? 'border-neutral-800' : 'border-slate-300'
              }`}
            >
              <div
                className={`resume-header-accent absolute bottom-[-1px] left-0 h-[2px] w-28 ${
                  isDark ? 'bg-cyan-400' : 'bg-sky-600'
                }`}
              />

              <div className="min-w-0">
                <h3
                  className={`text-2xl sm:text-[30px] font-display font-extrabold tracking-tight leading-tight ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {PERSONAL_INFO.name}
                </h3>
              </div>

              {/* Balanced 2-Column Contact & Social Grid */}
              <div
                className={`resume-contact mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-3 text-xs sm:text-[12.2px] leading-[1.45] font-mono ${
                  isDark ? 'text-neutral-300' : 'text-slate-700'
                }`}
              >
                {/* Row 1, Col 1: Email */}
                <div className="resume-contact-item flex items-start gap-2.5 min-w-0">
                  <Mail
                    size={13}
                    className={`resume-contact-icon resume-lucide-icon mt-[3px] shrink-0 ${
                      isDark ? 'text-neutral-400' : 'text-slate-500'
                    }`}
                  />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <span
                      className={`resume-contact-label font-bold mr-1.5 ${
                        isDark ? 'text-neutral-100' : 'text-slate-900'
                      }`}
                    >
                      Email:
                    </span>
                    <a
                      href={`mailto:${PERSONAL_INFO.email}`}
                      className={`resume-contact-link hover:underline ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      {PERSONAL_INFO.email}
                    </a>
                  </div>
                </div>

                {/* Row 1, Col 2: Location */}
                <div className="resume-contact-item flex items-start gap-2.5 min-w-0">
                  <MapPin
                    size={13}
                    className={`resume-contact-icon resume-lucide-icon mt-[3px] shrink-0 ${
                      isDark ? 'text-neutral-400' : 'text-slate-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <span
                      className={`resume-contact-label font-bold mr-1.5 ${
                        isDark ? 'text-neutral-100' : 'text-slate-900'
                      }`}
                    >
                      Location:
                    </span>
                    <span
                      className={`resume-contact-value ${
                        isDark ? 'text-neutral-300' : 'text-slate-700'
                      }`}
                    >
                      {PERSONAL_INFO.location}
                    </span>
                  </div>
                </div>

                {/* Row 2, Col 1: GitHub */}
                <div className="resume-contact-item flex items-start gap-2.5 min-w-0">
                  <GitHubBrandIcon
                    className={`resume-contact-icon resume-github-icon mt-[3px] ${
                      isDark ? 'text-neutral-100' : 'text-[#181717]'
                    }`}
                  />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <span
                      className={`resume-contact-label font-bold mr-1.5 ${
                        isDark ? 'text-neutral-100' : 'text-slate-900'
                      }`}
                    >
                      GitHub:
                    </span>
                    <a
                      href={PERSONAL_INFO.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`resume-contact-link hover:underline ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      {renderWrapSafeUrl(PERSONAL_INFO.githubUrl)}
                    </a>
                  </div>
                </div>

                {/* Row 2, Col 2: LinkedIn */}
                <div className="resume-contact-item flex items-start gap-2.5 min-w-0">
                  <LinkedInBrandIcon className="resume-contact-icon mt-[3px]" />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <span
                      className={`resume-contact-label font-bold mr-1.5 ${
                        isDark ? 'text-neutral-100' : 'text-slate-900'
                      }`}
                    >
                      LinkedIn:
                    </span>
                    <a
                      href={PERSONAL_INFO.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`resume-contact-link hover:underline ${
                        isDark ? 'text-sky-400' : 'text-blue-600'
                      }`}
                    >
                      {renderWrapSafeUrl(PERSONAL_INFO.linkedinUrl)}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. PROFESSIONAL SUMMARY */}
            <div className="resume-section page-break-avoid">
              <h4 className={`resume-section-heading ${sectionHeadingClasses}`}>
                <span className={`resume-accent-bar ${accentBarClasses}`} />
                <span>PROFESSIONAL SUMMARY</span>
              </h4>

              <p
                className={`resume-body-text text-xs sm:text-[12.5px] leading-[1.58] ${
                  isDark ? 'text-neutral-300' : 'text-slate-700'
                }`}
              >
                {PROFESSIONAL_SUMMARY}
              </p>
            </div>

            {/* 3. EDUCATION */}
            <div className="resume-section">
              <h4 className={`resume-section-heading ${sectionHeadingClasses}`}>
                <span className={`resume-accent-bar ${accentBarClasses}`} />
                <span>EDUCATION</span>
              </h4>

              <div className="resume-education-list space-y-3 text-xs sm:text-[12.5px]">
                {EDUCATION.map((item) => (
                  <div
                    key={item.qualification}
                    className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-4 page-break-avoid"
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className={`resume-strong-text font-semibold ${
                          isDark ? 'text-neutral-100' : 'text-slate-900'
                        }`}
                      >
                        {item.qualification}
                      </p>

                      <p
                        className={`resume-body-text ${
                          isDark ? 'text-neutral-400' : 'text-slate-600'
                        }`}
                      >
                        {item.institution}
                      </p>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <p
                        className={`resume-muted font-mono text-[11px] sm:text-xs ${
                          isDark ? 'text-neutral-400' : 'text-slate-500'
                        }`}
                      >
                        {item.duration}
                      </p>

                      <p
                        className={`resume-strong-text font-medium text-[11px] sm:text-xs ${
                          isDark ? 'text-neutral-300' : 'text-slate-700'
                        }`}
                      >
                        {item.score}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. TECHNICAL SKILLS */}
            <div className="resume-section page-break-avoid">
              <h4 className={`resume-section-heading ${sectionHeadingClasses}`}>
                <span className={`resume-accent-bar ${accentBarClasses}`} />
                <span>TECHNICAL SKILLS</span>
              </h4>

              <div className="space-y-2 text-xs sm:text-[12.5px]">
                {SKILLS.map((skill) => (
                  <div
                    key={skill.category}
                    className="grid grid-cols-1 sm:grid-cols-[182px_1fr] gap-0.5 sm:gap-3"
                  >
                    <span
                      className={`resume-strong-text font-mono font-semibold ${
                        isDark ? 'text-neutral-100' : 'text-slate-900'
                      }`}
                    >
                      {skill.category}
                    </span>

                    <span
                      className={`resume-body-text ${
                        isDark ? 'text-neutral-300' : 'text-slate-700'
                      }`}
                    >
                      {skill.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. PROJECTS */}
            <div className="resume-section">
              <h4 className={`resume-section-heading ${sectionHeadingClasses}`}>
                <span className={`resume-accent-bar ${accentBarClasses}`} />
                <span>PROJECTS</span>
              </h4>

              <div className="resume-project-list space-y-3.5 text-xs sm:text-[12.2px]">
                {RESUME_PROJECTS.map((project) => (
                  <div
                    key={project.title}
                    className="page-break-avoid space-y-1"
                  >
                    <p className="font-bold flex flex-wrap items-baseline gap-x-1.5">
                      <span
                        className={`resume-strong-text ${
                          isDark ? 'text-neutral-100' : 'text-slate-900'
                        }`}
                      >
                        {project.title}
                      </span>
                      <span className="resume-muted text-neutral-500 font-normal">|</span>
                      <span
                        className={`resume-tech-text font-semibold text-[11.5px] ${
                          isDark ? 'text-cyan-400' : 'text-sky-600'
                        }`}
                      >
                        {project.technologies}
                      </span>
                    </p>

                    <ul
                      className={`resume-body-text list-disc pl-5 space-y-0.5 leading-[1.48] ${
                        isDark ? 'text-neutral-300' : 'text-slate-700'
                      }`}
                    >
                      {project.descriptions.map((description, index) => (
                        <li key={index}>{description}</li>
                      ))}

                      <li>
                        <strong
                          className={`resume-strong-text ${
                            isDark ? 'text-neutral-100' : 'text-slate-900'
                          }`}
                        >
                          GitHub:
                        </strong>{' '}
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`hover:underline break-all ${
                            isDark ? 'text-sky-400' : 'text-blue-600'
                          }`}
                        >
                          {project.github}
                        </a>
                      </li>
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. CERTIFICATIONS */}
            <div className="resume-section page-break-avoid">
              <h4 className={`resume-section-heading ${sectionHeadingClasses}`}>
                <span className={`resume-accent-bar ${accentBarClasses}`} />
                <span>CERTIFICATIONS</span>
              </h4>

              <ul
                className={`resume-body-text list-disc pl-5 space-y-1 text-xs sm:text-[12.2px] leading-[1.45] ${
                  isDark ? 'text-neutral-300' : 'text-slate-700'
                }`}
              >
                {CERTIFICATIONS.map((certification) => (
                  <li key={certification}>{certification}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          /* =================================================
             PLAIN TEXT VIEW
          ================================================= */

          <div
            className={`max-w-[794px] mx-auto p-6 sm:p-8 rounded-2xl border font-mono text-xs overflow-x-auto ${
              isDark
                ? 'bg-neutral-950 border-neutral-800 text-neutral-300'
                : 'bg-neutral-900 border-neutral-700 text-neutral-200'
            }`}
          >
            <pre className="whitespace-pre-wrap leading-relaxed">
{`${PERSONAL_INFO.name}

Email: ${PERSONAL_INFO.email}
Location: ${PERSONAL_INFO.location}
GitHub: ${PERSONAL_INFO.githubUrl}
LinkedIn: ${PERSONAL_INFO.linkedinUrl}

PROFESSIONAL SUMMARY
${PROFESSIONAL_SUMMARY}

EDUCATION
${EDUCATION.map(
  (item) =>
    `${item.qualification}\n${item.institution}\n${item.duration} | ${item.score}`
).join('\n\n')}

TECHNICAL SKILLS
${SKILLS.map((skill) => `${skill.category} ${skill.value}`).join('\n')}

PROJECTS
${RESUME_PROJECTS.map(
  (project, index) =>
    `${index + 1}. ${project.title} | ${project.technologies}\n${project.descriptions.map((description) => `- ${description}`).join('\n')}\nGitHub: ${project.github}`
).join('\n\n')}

CERTIFICATIONS
${CERTIFICATIONS.map((certification) => `- ${certification}`).join('\n')}`}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
