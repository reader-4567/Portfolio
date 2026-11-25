import React, { useState } from 'react';
import { PROJECTS } from '../../data/portfolioData';
import { Project } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { ProjectModal } from '../ui/ProjectModal';
import { Github, ArrowUpRight, ShoppingBag, Sliders, Copy, Check, RotateCcw, GitBranch } from 'lucide-react';

const STYLELAB_SWATCHES = [
  { name: 'Cyan', hex: '#06b6d4' },
  { name: 'Indigo', hex: '#6366f1' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Amber', hex: '#f59e0b' },
];

const STYLELAB_SHADOWS = [
  { label: 'None', css: 'none' },
  { label: 'Soft', css: '0 4px 10px rgba(0, 0, 0, 0.22)' },
  { label: 'Medium', css: '0 8px 18px rgba(6, 182, 212, 0.28)' },
  { label: 'Deep', css: '0 12px 24px rgba(0, 0, 0, 0.42)' },
];

// Interactive mini StyleLab CSS playground widget inside the project card
function MiniStyleLab({ isDark }: { isDark: boolean }) {
  const [borderRadius, setBorderRadius] = useState<number>(12);
  const [shadowIndex, setShadowIndex] = useState<number>(2);
  const [swatchIndex, setSwatchIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const activeColor = STYLELAB_SWATCHES[swatchIndex];
  const activeShadow = STYLELAB_SHADOWS[shadowIndex];

  const generatedCss = `border-radius: ${borderRadius}px;\nbackground: ${activeColor.hex};\nbox-shadow: ${activeShadow.css};`;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(generatedCss);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBorderRadius(12);
    setShadowIndex(2);
    setSwatchIndex(0);
    setCopied(false);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full h-full p-3 flex flex-col justify-between rounded-xl select-none font-mono border ${
        isDark
          ? 'bg-neutral-950 text-neutral-100 border-neutral-800/80'
          : 'bg-neutral-50 text-neutral-900 border-neutral-200'
      }`}
    >
      {/* Mini Toolbar */}
      <div
        className={`flex items-center justify-between text-[10px] pb-1.5 border-b ${
          isDark ? 'border-neutral-800' : 'border-neutral-200'
        }`}
      >
        <span className={`flex items-center gap-1.5 font-semibold ${isDark ? 'text-cyan-400' : 'text-cyan-700'}`}>
          <Sliders size={12} />
          StyleLab
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
              copied
                ? isDark
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : isDark
                ? 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700'
                : 'bg-white border-neutral-300 text-neutral-700 hover:text-black hover:border-neutral-400'
            }`}
            aria-label="Copy generated CSS"
          >
            {copied ? <Check size={10} /> : <Copy size={10} />}
            <span>{copied ? 'Copied' : 'Copy CSS'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
              isDark
                ? 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                : 'bg-white border-neutral-300 text-neutral-600 hover:text-black hover:border-neutral-400'
            }`}
            aria-label="Reset CSS playground controls"
          >
            <RotateCcw size={10} />
          </button>
        </div>
      </div>

      {/* Controls + Live Preview */}
      <div className="grid grid-cols-2 gap-2.5 my-1.5 items-center">
        {/* Controls Column */}
        <div className="space-y-1.5 text-[10px]">
          <div>
            <div className="flex justify-between mb-0.5">
              <span className={isDark ? 'text-neutral-400' : 'text-neutral-600'}>Radius</span>
              <span className={isDark ? 'text-neutral-200' : 'text-neutral-800'}>{borderRadius}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              value={borderRadius}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setBorderRadius(Number(e.target.value))}
              aria-label="Border radius"
              className="w-full h-1 accent-cyan-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between mb-0.5">
              <span className={isDark ? 'text-neutral-400' : 'text-neutral-600'}>Shadow</span>
              <span className={isDark ? 'text-neutral-200' : 'text-neutral-800'}>{activeShadow.label}</span>
            </div>
            <input
              type="range"
              min={0}
              max={STYLELAB_SHADOWS.length - 1}
              value={shadowIndex}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setShadowIndex(Number(e.target.value))}
              aria-label="Box shadow intensity"
              className="w-full h-1 accent-cyan-500 cursor-pointer"
            />
          </div>

          <div>
            <span className={`block mb-1 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>Background</span>
            <div className="flex items-center gap-1.5">
              {STYLELAB_SWATCHES.map((swatch, idx) => (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSwatchIndex(idx);
                  }}
                  aria-label={`Select ${swatch.name} background`}
                  style={{ backgroundColor: swatch.hex }}
                  className={`w-4 h-4 rounded-full transition-transform ${
                    swatchIndex === idx
                      ? isDark
                        ? 'ring-2 ring-white ring-offset-1 ring-offset-neutral-950 scale-110'
                        : 'ring-2 ring-neutral-900 ring-offset-1 ring-offset-neutral-50 scale-110'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Live Preview Box */}
        <div
          className={`h-[86px] rounded-lg border flex items-center justify-center p-2 ${
            isDark
              ? 'bg-neutral-900/70 border-neutral-800'
              : 'bg-white border-neutral-200'
          }`}
        >
          <div
            style={{
              borderRadius: `${borderRadius}px`,
              backgroundColor: activeColor.hex,
              boxShadow: activeShadow.css,
            }}
            className="w-14 h-14 transition-all duration-150 flex items-center justify-center text-[10px] font-bold text-white tracking-tight"
          >
            Preview
          </div>
        </div>
      </div>

      {/* Live Generated CSS Output */}
      <div
        className={`px-2 py-1 rounded border text-[9px] leading-tight overflow-hidden ${
          isDark
            ? 'bg-neutral-900 border-neutral-800 text-neutral-300'
            : 'bg-white border-neutral-200 text-neutral-700'
        }`}
      >
        <div className="truncate">
          <span className={isDark ? 'text-cyan-400' : 'text-cyan-700'}>border-radius:</span> {borderRadius}px;{' '}
          <span className={isDark ? 'text-cyan-400' : 'text-cyan-700'}>background:</span> {activeColor.hex};
        </div>
        <div className="truncate">
          <span className={isDark ? 'text-cyan-400' : 'text-cyan-700'}>box-shadow:</span> {activeShadow.css};
        </div>
      </div>
    </div>
  );
}

// Procedural visual illustration for E-Commerce UI Clone
function EcommercePreview() {
  return (
    <div className="w-full h-full p-4 flex flex-col justify-between bg-neutral-950 text-neutral-100 rounded-xl font-mono text-[11px]">
      <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <ShoppingBag size={14} className="text-cyan-400" />
          <span className="font-semibold text-neutral-200">APEX STORE // UI</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-[10px] text-neutral-400">Cart (3)</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 my-2">
        <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 flex flex-col justify-between">
          <div className="w-full h-14 rounded bg-neutral-800/80 mb-2 flex items-center justify-center text-neutral-600 font-sans text-xs">
            Sneaker V1
          </div>
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-neutral-300">Titanium Low</span>
            <span className="text-cyan-400 font-bold">$189</span>
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 flex flex-col justify-between">
          <div className="w-full h-14 rounded bg-neutral-800/80 mb-2 flex items-center justify-center text-neutral-600 font-sans text-xs">
            Chrono 01
          </div>
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-neutral-300">Steel Watch</span>
            <span className="text-cyan-400 font-bold">$240</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-neutral-500 pt-1">
        <span>Responsive Grid</span>
        <span className="text-emerald-400">Cart Total: $429.00</span>
      </div>
    </div>
  );
}

// Procedural visual illustration for GitHub Profile Viewer
function GitHubViewerPreview() {
  return (
    <div className="w-full h-full p-4 flex flex-col justify-between bg-neutral-950 text-neutral-100 rounded-xl font-mono text-[11px]">
      <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <GitBranch size={14} className="text-cyan-400" />
          <span className="text-neutral-300">GH API Explorer</span>
        </div>
        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          200 OK
        </span>
      </div>

      <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 space-y-2 my-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 text-xs font-bold">
            SK
          </div>
          <div>
            <div className="text-xs font-semibold text-neutral-200">reader-4567</div>
            <div className="text-[10px] text-neutral-500">Public Repos: Active</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 text-[10px] text-center pt-1 border-t border-neutral-800/60">
          <div className="p-1 rounded bg-neutral-950">
            <span className="text-neutral-500 block">Repos</span>
            <span className="text-neutral-200 font-bold">LIVE</span>
          </div>
          <div className="p-1 rounded bg-neutral-950">
            <span className="text-neutral-500 block">Followers</span>
            <span className="text-neutral-200 font-bold">SYNC</span>
          </div>
          <div className="p-1 rounded bg-neutral-950">
            <span className="text-neutral-500 block">API</span>
            <span className="text-cyan-400 font-bold">REST</span>
          </div>
        </div>
      </div>

      <div className="text-[10px] text-neutral-500 flex justify-between">
        <span>Asynchronous Fetch</span>
        <span>Rate-limit safe</span>
      </div>
    </div>
  );
}

export const Projects: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const getCustomPreview = (id: string) => {
    switch (id) {
      case 'stylelab':
        return <MiniStyleLab isDark={isDark} />;
      case 'ecommerce-ui-clone':
        return <EcommercePreview />;
      case 'github-profile-viewer':
        return <GitHubViewerPreview />;
      default:
        return null;
    }
  };

  return (
    <section
      id="projects"
      className="py-16 sm:py-24 relative overflow-hidden border-t border-neutral-800/40 dark:border-neutral-800/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-16 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono tracking-wider mb-3 text-neutral-500">
              <span className="text-neutral-400">03</span>
              <span>//</span>
              <span className="uppercase">FEATURED PORTFOLIO WORK</span>
            </div>
            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight">
              Selected Projects
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-mono text-neutral-500 max-w-md">
            Production builds, interactive algorithms, and API tools built with authentic code and clean architecture.
          </p>
        </div>

        {/* Project Editorial Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {PROJECTS.map((project, index) => (
            <div
              key={project.id}
              className={`group flex flex-col justify-between rounded-3xl border transition-all duration-300 overflow-hidden ${
                isDark
                  ? 'bg-neutral-950/70 border-neutral-800 hover:border-neutral-600 hover:shadow-2xl hover:shadow-cyan-500/5'
                  : 'bg-white border-neutral-200 hover:border-neutral-400 hover:shadow-xl'
              }`}
            >
              <div>
                {/* Visual Preview Container */}
                <div className="p-4 sm:p-5 border-b border-neutral-800/50 dark:border-neutral-800/50 bg-neutral-900/30">
                  <div className="w-full h-56 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center relative">
                    {getCustomPreview(project.id)}
                  </div>
                </div>

                {/* Content Container */}
                <div className="p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono tracking-widest uppercase text-cyan-400">
                      0{index + 1} // {project.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-display font-bold group-hover:text-cyan-400 transition-colors">
                      {project.title}
                    </h3>
                    {project.subtitle && (
                      <p className={`text-xs font-mono mt-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                        {project.subtitle}
                      </p>
                    )}
                  </div>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed ${
                      isDark ? 'text-neutral-400' : 'text-neutral-600'
                    }`}
                  >
                    {project.shortDescription}
                  </p>

                  {/* Technology Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className={`text-[10px] font-mono px-2.5 py-1 rounded-md border ${
                          isDark
                            ? 'bg-neutral-900 border-neutral-800 text-neutral-300'
                            : 'bg-neutral-100 border-neutral-300 text-neutral-700'
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div
                className={`p-6 pt-0 flex items-center justify-between gap-3`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className={`text-xs font-mono font-medium flex items-center gap-1.5 px-4 py-2 rounded-xl border transition-colors ${
                    isDark
                      ? 'border-neutral-700 hover:border-neutral-500 text-neutral-200 hover:text-white bg-neutral-900/60'
                      : 'border-neutral-300 hover:border-neutral-400 text-neutral-800 hover:text-black bg-neutral-100'
                  }`}
                >
                  <span>Details & Code</span>
                  <ArrowUpRight size={13} />
                </button>

                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-2 rounded-xl border transition-colors ${
                    isDark
                      ? 'border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                      : 'border-neutral-200 text-neutral-600 hover:text-black hover:border-neutral-300'
                  }`}
                  aria-label={`GitHub repo for ${project.title}`}
                  title="View GitHub repository"
                >
                  <Github size={16} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Live Project Detail Modal */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </div>
    </section>
  );
};
