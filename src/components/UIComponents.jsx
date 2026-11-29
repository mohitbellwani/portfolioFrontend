import React from 'react';
import { Briefcase, ExternalLink, Code2, Github, ChevronRight } from 'lucide-react';
import { getThemeClasses } from '../utils/theme';
import { motion } from 'framer-motion';
import { fadeIn } from '../utils/motion';
import SpotlightCard from './SpotlightCard';

export const SectionHeader = ({ title, label, isDark }) => {
  const theme = getThemeClasses(isDark);
  return (
    <div className="mb-14">
      <div className={`font-mono-brand text-xs ${theme.accent} tracking-[3px] uppercase mb-2 flex items-center gap-2`}>
        <span className={`w-2 h-0.5 ${isDark ? 'bg-cyan-400' : 'bg-[#f59e0b]'}`}></span>
        {label || `// ${title.toLowerCase()}`}
      </div>
      <h2 className={`text-3xl sm:text-4xl font-bold tracking-tight ${theme.textHeader}`}>{title}</h2>
      <div
        className={`w-14 h-[2px] ${theme.dividerGradient} rounded-full mt-3.5`}
      />
    </div>
  );
};

export const SkillCard = ({ category, items, icon, isDark, index }) => {
  const theme = getThemeClasses(isDark);
  const IconComp = icon;
  return (
    <SpotlightCard
      isDark={isDark}
      variants={fadeIn("right", "spring", index * 0.08, 0.75)}
      className="p-4 sm:p-6 transition-all duration-300 group"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-9 h-9 min-w-[36px] max-w-[36px] min-h-[36px] max-h-[36px] aspect-square rounded-xl ${theme.accentBgLight} border ${theme.borderAccent} flex items-center justify-center flex-shrink-0 ${theme.accentLight} text-sm group-hover:scale-105 transition-transform duration-300`}>
          {IconComp ? <IconComp size={18} className="w-[18px] h-[18px] flex-shrink-0 block" /> : null}
        </div>
        <h3 className={`text-base font-semibold ${theme.textHeader} tracking-tight`}>{category}</h3>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((skill, idx) => (
          <span
            key={idx}
            className={`px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-lg text-xs font-medium border ${theme.tagBg} ${theme.tagText} ${theme.tagHover} transition-all duration-200 cursor-default font-mono-brand`}
          >
            {skill}
          </span>
        ))}
      </div>
    </SpotlightCard>
  );
};

export const TimelineItem = ({ role, company, period, description, isLast, isDark, index }) => {
  const theme = getThemeClasses(isDark);
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-50px" }}
      variants={fadeIn("left", "spring", index * 0.15, 0.75)}
      className="relative pl-7 sm:pl-10 pb-8 sm:pb-10 last:pb-0"
    >
      {!isLast && (
        <motion.div
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          style={{ originY: 0 }}
          className={`absolute left-[7px] sm:left-[9px] top-2 bottom-0 w-[2px] ${
            isDark
              ? 'bg-gradient-to-b from-cyan-400 via-blue-500/50 to-transparent'
              : 'bg-gradient-to-b from-[#f59e0b] via-[#d97706]/40 to-transparent'
          }`}
        />
      )}

      {/* Timeline Node Beacon */}
      <motion.div
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`absolute left-0 sm:left-[2px] top-2 w-4 h-4 rounded-full z-10 flex items-center justify-center ${
          isDark ? 'bg-cyan-400' : 'bg-[#f59e0b]'
        }`}
        style={{
          boxShadow: isDark
            ? '0 0 16px rgba(0, 229, 255, 0.8), 0 0 0 4px #08090e'
            : '0 0 14px rgba(245, 158, 11, 0.8), 0 0 0 4px #f5f0e8',
        }}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#08090e]' : 'bg-[#f5f0e8]'}`} />
      </motion.div>

      <SpotlightCard isDark={isDark} className="p-4 sm:p-6 transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2.5 gap-2">
          <h3 className={`text-base sm:text-lg font-bold ${theme.textHeader} tracking-tight`}>{role}</h3>
          <span className={`font-mono-brand text-[11px] ${theme.accentLight} ${theme.accentBgLight} px-2.5 py-1 rounded-md w-fit border ${theme.borderAccent}`}>
            {period}
          </span>
        </div>
        <div className={`${theme.textMuted} font-medium mb-3 flex items-center gap-2 text-xs uppercase tracking-wider`}>
          <Briefcase size={13} className={theme.accent} /> {company}
        </div>
        <p className={`${theme.textSecondary} text-sm leading-relaxed`}>
          {description}
        </p>
      </SpotlightCard>
    </motion.div>
  );
};

export const ProjectCard = ({ project, onSelect, isDark, index }) => {
  const theme = getThemeClasses(isDark);
  return (
    <SpotlightCard
      isDark={isDark}
      variants={fadeIn("up", "spring", index * 0.15, 0.75)}
      className="p-5 sm:p-7 flex flex-col h-full group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`font-mono-brand text-[11px] uppercase tracking-[2px] ${theme.accentNeon} font-medium`}>
          {project.type}
        </div>

        {/* Quick-access Links */}
        <div className="flex items-center gap-1.5">
          {project.liveDemo && (
            <a
              href={project.liveDemo}
              target="_blank"
              rel="noreferrer"
              className={`p-2 rounded-lg border ${theme.border} ${theme.textMuted} hover:${isDark ? 'text-cyan-400 hover:border-cyan-500/40' : 'text-[#d97706] hover:border-[#d97706]/40'} transition-colors`}
              title="Live Demo"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={14} />
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className={`p-2 rounded-lg border ${theme.border} ${theme.textMuted} hover:${isDark ? 'text-cyan-400 hover:border-cyan-500/40' : 'text-[#d97706] hover:border-[#d97706]/40'} transition-colors`}
              title="GitHub Repository"
              onClick={(e) => e.stopPropagation()}
            >
              <Github size={14} />
            </a>
          )}
          {!project.github && project.githubLabel && (
            <span
              className={`px-2 py-1 text-[10px] font-mono-brand rounded border ${theme.border} ${theme.textMuted}`}
              title={project.githubLabel}
            >
              {project.githubLabel}
            </span>
          )}
        </div>
      </div>

      <h3 className={`text-xl font-bold ${theme.textHeader} mb-2.5 tracking-tight group-hover:${isDark ? 'text-cyan-300' : 'text-[#d97706]'} transition-colors`}>
        {project.title}
      </h3>
      <p className={`${theme.textSecondary} text-sm mb-5 line-clamp-3 flex-1 leading-relaxed`}>
        {project.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mb-6">
        {project.tags.slice(0, 4).map((tag, i) => (
          <span key={i} className={`font-mono-brand text-[11px] px-2.5 py-1 rounded-md border ${theme.tagBg} ${theme.tagText}`}>
            {tag}
          </span>
        ))}
      </div>

      <button
        onClick={() => onSelect(project)}
        className={`mt-auto w-full py-2.5 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider rounded-xl transition-all duration-200 border ${
          isDark
            ? 'border-white/[0.1] text-cyan-300 hover:bg-cyan-500/10 hover:border-cyan-400/50'
            : 'border-black/[0.1] text-[#d97706] hover:bg-amber-50 hover:border-amber-400'
        }`}
      >
        <span>View Architecture & Details</span>
        <ChevronRight size={14} />
      </button>
    </SpotlightCard>
  );
};

export const NavLink = ({ section, active, onClick, label, isDark }) => {
  const theme = getThemeClasses(isDark);
  const isActive = active === section;
  return (
    <button
      onClick={() => onClick(section)}
      className={`text-xs font-medium uppercase tracking-wider transition-all duration-200 py-1 relative ${
        isActive
          ? `${theme.accentLight} font-semibold`
          : `${theme.textMuted} hover:${isDark ? 'text-cyan-300' : 'text-[#d97706]'}`
      }`}
    >
      {label}
      {isActive && (
        <motion.span
          layoutId="activeNavIndicator"
          className={`absolute -bottom-1 left-0 right-0 h-0.5 ${isDark ? 'bg-cyan-400' : 'bg-[#f59e0b]'} rounded-full`}
        />
      )}
    </button>
  );
};

export const MobileNavItem = ({ section, active, onClick, icon: Icon, label, isDark }) => {
  const theme = getThemeClasses(isDark);
  const isActive = active === section;
  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(section)}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200 text-sm ${
        isActive
          ? `${theme.accentBg} text-white shadow-md font-semibold`
          : `${theme.textMuted} ${isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-black/[0.04]'} hover:${isDark ? 'text-cyan-300' : 'text-[#d97706]'}`
      }`}
    >
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </motion.button>
  );
};

export const Footer = ({ isDark }) => {
  const theme = getThemeClasses(isDark);
  return (
    <footer className={`border-t ${theme.border} pt-10 mt-16 text-center ${theme.textMuted} text-xs font-mono-brand pb-10 relative z-[1]`}>
      <p>
        Architected & built by <span className={theme.accentLight}>Mohit Bellwani</span> • Powered by OCI Always Free Compute
      </p>
    </footer>
  );
};
