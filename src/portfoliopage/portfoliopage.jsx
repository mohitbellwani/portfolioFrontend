import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Linkedin, Mail, Github, User, Briefcase,
  Cpu, Code2, GraduationCap, Award, MapPin,
  Sun, Moon, Menu, X, Phone, FileDownIcon
} from 'lucide-react';

import MBLogo from '../Logo';
import { INITIAL_RESUME_DATA } from '../data/resumeData';
import { getThemeClasses } from '../utils/theme';
const ProjectDetailView = lazy(() => import('../components/ProjectDetail'));
import LitCubeGrid from '../components/LitCubeGrid';
import SpotlightCard from '../components/SpotlightCard';
import { AnimatePresence, motion } from 'framer-motion';
import { fadeIn, staggerContainer } from '../utils/motion';
import {
  SectionHeader, SkillCard, TimelineItem,
  ProjectCard, NavLink, MobileNavItem, Footer
} from '../components/UIComponents';

const TYPEWRITER_TITLES = [
  "Applied AI Engineer",
  "Application Support Specialist",
  "Full Stack Developer",
  "Python Automation Expert"
];

function TypewriterTitle({ className }) {
  const [typeText, setTypeText] = useState('');
  const typeRef = useRef({ idx: 0, charIdx: 0, deleting: false });

  useEffect(() => {
    let timer;
    const typeLoop = () => {
      const { idx, charIdx, deleting } = typeRef.current;
      const cur = TYPEWRITER_TITLES[idx];

      if (!deleting) {
        setTypeText(cur.substring(0, charIdx + 1));
        typeRef.current.charIdx++;
        if (typeRef.current.charIdx === cur.length) {
          typeRef.current.deleting = true;
          timer = setTimeout(typeLoop, 2200);
          return;
        }
        timer = setTimeout(typeLoop, 70);
      } else {
        setTypeText(cur.substring(0, charIdx - 1));
        typeRef.current.charIdx--;
        if (typeRef.current.charIdx === 0) {
          typeRef.current.deleting = false;
          typeRef.current.idx = (idx + 1) % TYPEWRITER_TITLES.length;
          timer = setTimeout(typeLoop, 400);
          return;
        }
        timer = setTimeout(typeLoop, 35);
      }
    };

    timer = setTimeout(typeLoop, 500);
    return () => clearTimeout(timer);
  }, []);

  return <span className={className}>{typeText}</span>;
}

export default function PortfolioPage() {
  const [data] = useState(INITIAL_RESUME_DATA);
  const [activeSection, setActiveSection] = useState('about');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => setIsDark(!isDark);

  // Synchronize Body Background
  useEffect(() => {
    if (isDark) {
      document.body.style.backgroundColor = '#08090e';
      document.body.style.color = '#f1f5f9';
    } else {
      document.body.style.backgroundColor = '#f5f0e8';
      document.body.style.color = '#1a1a2e';
    }
  }, [isDark]);

  // Dynamically update favicon based on theme
  useEffect(() => {
    const favicon = document.getElementById('favicon');
    if (favicon) {
      const bgColor = isDark ? '#0f111a' : '#ede7db';
      const textColor = isDark ? '#00e5ff' : '#d97706';

      const svgString = `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" rx="20" fill="${bgColor}" />
          <text x="50" y="52" dominant-baseline="central" text-anchor="middle" fill="${textColor}" font-size="46" font-family="'Space Grotesk', Arial, sans-serif" font-weight="bold">
            MB
          </text>
        </svg>
      `;
      const encodedSvg = encodeURIComponent(svgString);
      favicon.href = `data:image/svg+xml,${encodedSvg}`;
    }
  }, [isDark]);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  // SCROLL SPY (Throttled with requestAnimationFrame for 60fps/120fps smooth scrolling)
  useEffect(() => {
    if (selectedProject) return;

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const sections = ['about', 'experience', 'freelance', 'internships', 'skills', 'projects', 'education', 'contact'];
          let currentSection = activeSection;

          for (const section of sections) {
            const element = document.getElementById(section);
            if (element) {
              const rect = element.getBoundingClientRect();
              if (rect.top >= 0 && rect.top <= 280) {
                currentSection = section;
                break;
              } else if (rect.top < 0 && rect.bottom > 120) {
                currentSection = section;
              }
            }
          }

          if (currentSection !== activeSection) {
            setActiveSection(currentSection);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeSection, selectedProject]);

  const theme = getThemeClasses(isDark);

  const scrollToSection = (id) => {
    if (selectedProject) {
      setSelectedProject(null);
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
          setActiveSection(id);
        }
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(id);
      }
    }
    setIsMobileMenuOpen(false);
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navSections = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'skills', label: 'Tech Stack' },
    { id: 'projects', label: 'Projects' },
    { id: 'education', label: 'Education' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <div
      className={`w-full max-w-full overflow-x-hidden min-h-screen ${theme.text} transition-colors duration-500 relative`}
      style={{ fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Interactive 3D Lit Cube Grid Background inspired by Franky Hung */}
      <LitCubeGrid isDark={isDark} />

      {/* ═════ Fixed Top Nav ═════ */}
      <nav
        className={`fixed top-0 left-0 right-0 z-40 ${theme.navBg} backdrop-blur-md border-b ${theme.border} transition-all duration-300`}
      >
        <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-3 sm:px-6 py-2.5 sm:py-4 flex items-center justify-between gap-2">
          {/* Logo */}
          <a
            href="#"
            className="flex items-center gap-2 sm:gap-3 no-underline group min-w-0 flex-shrink"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <div className="flex-shrink-0">
              <MBLogo isDark={isDark} size={34} />
            </div>
            <span className={`font-semibold text-sm sm:text-[17px] tracking-tight sm:tracking-wide whitespace-nowrap truncate ${theme.textHeader} group-hover:${isDark ? 'text-cyan-400' : 'text-[#d97706]'} transition-colors`}>
              Mohit Bellwani
            </span>
          </a>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-7">
            {navSections.map((s) => (
              <NavLink
                key={s.id}
                section={s.id}
                active={!selectedProject ? activeSection : ''}
                onClick={scrollToSection}
                label={s.label}
                isDark={isDark}
              />
            ))}
          </div>

          {/* Right: Journey Mode + Theme Toggle + Socials + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Journey Mode Link */}
            <a
              href="/journey"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-[11px] sm:text-xs font-mono font-bold transition-all no-underline whitespace-nowrap flex-shrink-0"
              title="Launch Interactive Space Journey Mode"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"></span>
              <span className="sm:hidden">Journey</span>
              <span className="hidden sm:inline">Journey Mode</span>
            </a>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border ${theme.border} ${theme.cardBg} flex items-center justify-center cursor-pointer text-base transition-all duration-300 ${theme.accentLight} hover:${isDark ? 'border-cyan-400/50' : 'border-[#d97706]/50'} flex-shrink-0`}
              title="Toggle theme"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Desktop Socials & Resume */}
            <div className="hidden lg:flex items-center gap-2.5">
              <a
                href={data.profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub Profile"
                className={`w-9 h-9 flex items-center justify-center rounded-lg border ${theme.border} ${theme.textMuted} hover:${isDark ? 'text-cyan-400 hover:border-cyan-500/40' : 'text-[#d97706] hover:border-[#d97706]/40'} transition-all duration-200 no-underline`}
              >
                <Github size={16} />
              </a>
              <a
                href={data.profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn Profile"
                className={`w-9 h-9 flex items-center justify-center rounded-lg border ${theme.border} ${theme.textMuted} hover:${isDark ? 'text-cyan-400 hover:border-cyan-500/40' : 'text-[#d97706] hover:border-[#d97706]/40'} transition-all duration-200 no-underline`}
              >
                <Linkedin size={16} />
              </a>
              <a
                href={data.profile.resume}
                download={data.profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                target="_blank"
                rel="noreferrer"
                aria-label="Download Resume"
                title="Download Resume (V13)"
                className={`w-9 h-9 flex items-center justify-center rounded-lg border ${theme.border} ${theme.textMuted} hover:${isDark ? 'text-cyan-400 hover:border-cyan-500/40' : 'text-[#d97706] hover:border-[#d97706]/40'} transition-all duration-200 no-underline`}
              >
                <FileDownIcon size={16} />
              </a>
            </div>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
              className={`lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl border ${theme.border} ${theme.cardBg} flex items-center justify-center cursor-pointer ${theme.textMuted} hover:${isDark ? 'text-cyan-400' : 'text-[#d97706]'} transition-colors flex-shrink-0`}
            >
              {isMobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className={`fixed inset-0 z-30 ${theme.bg} pt-[calc(5rem+env(safe-area-inset-top,0px))] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] px-6 lg:hidden flex flex-col overflow-y-auto`}
            style={{ backdropFilter: 'blur(20px)' }}
          >
            <div className="flex flex-col gap-2 mt-2 flex-shrink-0">
              <MobileNavItem section="about" active={activeSection} onClick={scrollToSection} icon={User} label="About" isDark={isDark} />
              <MobileNavItem section="experience" active={activeSection} onClick={scrollToSection} icon={Briefcase} label="Experience" isDark={isDark} />
              <MobileNavItem section="skills" active={activeSection} onClick={scrollToSection} icon={Cpu} label="Tech Stack" isDark={isDark} />
              <MobileNavItem section="projects" active={activeSection} onClick={scrollToSection} icon={Code2} label="Projects" isDark={isDark} />
              <MobileNavItem section="education" active={activeSection} onClick={scrollToSection} icon={GraduationCap} label="Education" isDark={isDark} />
              <MobileNavItem section="contact" active={activeSection} onClick={scrollToSection} icon={Mail} label="Contact" isDark={isDark} />
              <a
                href="/journey"
                className="mt-2 px-4 py-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 flex items-center gap-3 text-sm font-mono font-bold no-underline"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Launch Journey Mode (3D Space)</span>
              </a>
            </div>

            <div className={`mt-auto pt-6 border-t ${theme.border} flex-shrink-0`}>
              <a
                href={data.profile.resume}
                download={data.profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                target="_blank"
                rel="noreferrer"
                className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold mb-4 no-underline ${theme.btnPrimaryGradient} text-white shadow-lg`}
              >
                <FileDownIcon size={16} /> Download Resume (V13 PDF)
              </a>
              <div className="flex gap-6 justify-center">
                <a href={data.profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={`${theme.textMuted} transition-transform hover:scale-110`}><Linkedin size={22} /></a>
                <a href={`mailto:${data.profile.email}`} aria-label="Email" className={`${theme.textMuted} transition-transform hover:scale-110`}><Mail size={22} /></a>
                <a href={data.profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className={`${theme.textMuted} transition-transform hover:scale-110`}><Github size={22} /></a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═════ Main Content ═════ */}
      <main className="relative z-10 w-full max-w-full overflow-x-hidden">
        {selectedProject ? (
          <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6 pt-24">
            <Suspense
              fallback={
                <div className="min-h-[50vh] flex items-center justify-center">
                  <div className={`w-8 h-8 border-3 border-t-transparent ${theme.borderAccent} rounded-full animate-spin`} />
                </div>
              }
            >
              <ProjectDetailView project={selectedProject} onBack={() => setSelectedProject(null)} isDark={isDark} />
            </Suspense>
          </div>
        ) : (
          <>
            {/* ═════ Hero Section ═════ */}
            <section className="min-h-screen flex items-center pt-24 pb-12 sm:pt-20 sm:pb-0 w-full max-w-full overflow-hidden">
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 sm:gap-12 lg:gap-16 items-center">
                  {/* Left Column: Heading & Value Prop */}
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  >
                    <div className={`font-mono-brand text-xs ${theme.accentLight} tracking-[3px] uppercase mb-4 flex items-center gap-2`}>
                      <span className={theme.accent}>—</span> Hello World
                    </div>
                    <h1 className={`text-3xl sm:text-5xl lg:text-[60px] font-bold leading-[1.08] sm:leading-[1.05] mb-5 tracking-tight ${theme.textHeader} break-words`}>
                      I'm<br />
                      <span
                        className={`${theme.nameGradient} bg-clip-text text-transparent`}
                        style={{ backgroundSize: '200% 200%', animation: 'gradientShift 4s ease-in-out infinite' }}
                      >
                        Mohit Bellwani
                      </span>
                    </h1>
                    <p className={`text-lg sm:text-xl ${theme.textSecondary} mb-3`}>
                      <TypewriterTitle className={theme.accentLight} />
                      <span className={`${theme.accentNeon} animate-pulse`}>|</span>
                    </p>
                    <p className={`text-sm sm:text-base ${theme.textMuted} max-w-[500px] mb-8 sm:mb-9 leading-relaxed`}>
                      {data.profile.tagline}
                    </p>
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
                      <a
                        href="#projects"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection('projects');
                        }}
                        className={`w-full sm:w-auto justify-center px-4 sm:px-7 py-3 sm:py-3.5 rounded-xl font-semibold text-xs sm:text-sm text-white no-underline inline-flex items-center gap-2 transition-all duration-300 hover:-translate-y-0.5 ${theme.btnPrimaryGradient}`}
                        style={{
                          boxShadow: isDark
                            ? '0 0 28px rgba(0,229,255,0.2), 0 4px 12px rgba(0,0,0,0.3)'
                            : '0 0 28px rgba(37,99,235,0.2), 0 4px 12px rgba(0,0,0,0.1)',
                        }}
                      >
                        View Projects →
                      </a>
                      <a
                        href={data.profile.resume}
                        download={data.profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                        target="_blank"
                        rel="noreferrer"
                        className={`w-full sm:w-auto justify-center px-4 sm:px-7 py-3 sm:py-3.5 rounded-xl font-semibold text-xs sm:text-sm no-underline inline-flex items-center gap-2 border ${theme.border} ${theme.cardBg} ${theme.textSecondary} shadow-sm transition-all duration-300 hover:-translate-y-0.5 ${theme.cardHoverBorder}`}
                      >
                        <FileDownIcon size={16} /> Resume
                      </a>
                      <a
                        href={data.profile.github}
                        target="_blank"
                        rel="noreferrer"
                        className={`w-full sm:w-auto justify-center px-4 sm:px-7 py-3 sm:py-3.5 rounded-xl font-semibold text-xs sm:text-sm no-underline inline-flex items-center gap-2 border ${theme.border} ${theme.cardBg} ${theme.textSecondary} shadow-sm transition-all duration-300 hover:-translate-y-0.5 ${theme.cardHoverBorder}`}
                      >
                        <Github size={16} /> GitHub
                      </a>
                      <a
                        href="#contact"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToSection('contact');
                        }}
                        className={`w-full sm:w-auto justify-center px-4 sm:px-7 py-3 sm:py-3.5 rounded-xl font-semibold text-xs sm:text-sm no-underline inline-flex items-center gap-2 border ${theme.border} ${theme.cardBg} ${theme.textSecondary} shadow-sm transition-all duration-300 hover:-translate-y-0.5 ${theme.cardHoverBorder}`}
                      >
                        Contact
                      </a>
                    </div>
                  </motion.div>

                  {/* Orbital Logo */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                    className="flex items-center justify-center order-first lg:order-last my-2 lg:my-0"
                  >
                    <div className="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] lg:w-[280px] lg:h-[280px]">
                      {/* Outer ring */}
                      <div
                        className={`absolute inset-0 rounded-full border-2 ${theme.borderAccent}`}
                        style={{ animation: 'hexRotate 20s linear infinite' }}
                      >
                        <div
                          className={`absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full`}
                          style={{
                            background: isDark ? '#00e5ff' : '#f59e0b',
                            boxShadow: isDark ? '0 0 16px #00e5ff' : '0 0 16px #f59e0b',
                          }}
                        />
                        <div
                          className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full`}
                          style={{
                            background: isDark ? '#00e5ff' : '#f59e0b',
                            boxShadow: isDark ? '0 0 16px #00e5ff' : '0 0 16px #f59e0b',
                          }}
                        />
                      </div>
                      {/* Inner dashed ring */}
                      <div
                        className={`absolute inset-3 sm:inset-5 rounded-full border border-dashed ${theme.borderAccent} opacity-40`}
                        style={{ animation: 'hexRotate 30s linear infinite reverse' }}
                      />
                      {/* Core */}
                      <div
                        className={`absolute inset-[38px] sm:inset-[50px] lg:inset-[50px] rounded-full ${theme.cardBg} border ${theme.borderAccent} flex items-center justify-center`}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        <span
                          className={`text-3xl sm:text-4xl lg:text-5xl font-bold ${theme.accentLight}`}
                          style={{
                            textShadow: isDark ? '0 0 30px rgba(0,229,255,0.35)' : '0 0 30px rgba(245,158,11,0.3)',
                            letterSpacing: 4,
                          }}
                        >
                          MB
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* ═════ About ═════ */}
            <motion.section
              id="about"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Who I Am" label="// about" isDark={isDark} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                  <motion.div variants={fadeIn("up", "tween", 0.2, 0.75)}>
                    <p className={`text-base ${theme.textSecondary} leading-relaxed mb-4`}>
                      {data.profile.bio}
                    </p>
                    <div className={`flex flex-wrap gap-4 mt-6 text-xs font-mono-brand ${theme.textMuted}`}>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                        <MapPin size={14} className={theme.accent} /> {data.profile.location}
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                        <Mail size={14} className={theme.accent} /> {data.profile.email}
                      </span>
                    </div>
                  </motion.div>

                  <motion.div variants={fadeIn("up", "tween", 0.35, 0.75)} className="grid grid-cols-2 gap-3 sm:gap-4">
                    {[
                      { num: '3+', label: 'Years Experience' },
                      { num: '10+', label: 'Projects' },
                      { num: '5', label: 'Companies' },
                      { num: '2', label: 'Certifications' },
                    ].map((stat, i) => (
                      <SpotlightCard
                        key={i}
                        isDark={isDark}
                        className="p-4 sm:p-7 text-center"
                      >
                        <div className={`text-3xl sm:text-4xl font-bold font-mono-brand ${theme.accentLight} tracking-tight`}>
                          {stat.num}
                        </div>
                        <div className={`text-xs ${theme.textMuted} mt-1 font-medium`}>{stat.label}</div>
                      </SpotlightCard>
                    ))}
                  </motion.div>
                </div>
              </div>
            </motion.section>

            {/* ═════ Experience ═════ */}
            <motion.section
              id="experience"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Where I've Worked" label="// experience" isDark={isDark} />
                <div className="relative pl-1 sm:pl-2">
                  {data.experience.map((exp, index) => (
                    <TimelineItem
                      key={exp.id}
                      {...exp}
                      isLast={index === data.experience.length - 1}
                      isDark={isDark}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            </motion.section>

            {/* ═════ Freelance & Consulting ═════ */}
            <motion.section
              id="freelance"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Independent Projects & Consulting" label="// freelance" isDark={isDark} />
                <div className="relative pl-1 sm:pl-2">
                  {data.freelance.map((exp, index) => (
                    <TimelineItem
                      key={exp.id}
                      {...exp}
                      isLast={index === data.freelance.length - 1}
                      isDark={isDark}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            </motion.section>

            {/* ═════ Internships ═════ */}
            <motion.section
              id="internships"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Where It All Began" label="// internships" isDark={isDark} />
                <div className="relative pl-1 sm:pl-2">
                  {data.internships.map((exp, index) => (
                    <TimelineItem
                      key={exp.id}
                      {...exp}
                      isLast={index === data.internships.length - 1}
                      isDark={isDark}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            </motion.section>

            {/* ═════ Skills ═════ */}
            <motion.section
              id="skills"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Tools I Work With" label="// tech stack" isDark={isDark} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {data.skills.map((skillGroup, idx) => (
                    <SkillCard key={idx} {...skillGroup} isDark={isDark} index={idx} />
                  ))}
                </div>
              </div>
            </motion.section>

            {/* ═════ Projects ═════ */}
            <motion.section
              id="projects"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Things I've Built" label="// projects" isDark={isDark} />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {data.projects.map((project, index) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onSelect={handleProjectSelect}
                      isDark={isDark}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            </motion.section>

            {/* ═════ Education & Certifications ═════ */}
            <motion.section
              id="education"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  {/* Education */}
                  <motion.div variants={fadeIn("up", "tween", 0.2, 0.75)}>
                    <SectionHeader title="Academic Background" label="// education" isDark={isDark} />
                    <div className="space-y-4">
                      {data.education.map((edu, idx) => (
                        <SpotlightCard key={idx} isDark={isDark} className="p-6">
                          <h3 className={`text-base font-bold ${theme.textHeader} mb-1 tracking-tight`}>{edu.degree}</h3>
                          <p className={`text-xs ${theme.textMuted} mb-3`}>{edu.school}</p>
                          <div className="flex justify-between items-center text-xs">
                            <span className={`font-mono-brand ${theme.accentLight}`}>{edu.year}</span>
                            <span className={`font-mono-brand text-[11px] ${theme.accentBgLight} ${theme.accentLight} px-2.5 py-1 rounded-md border ${theme.borderAccent}`}>
                              {edu.detail}
                            </span>
                          </div>
                        </SpotlightCard>
                      ))}
                    </div>
                  </motion.div>

                  {/* Certifications */}
                  <motion.div variants={fadeIn("up", "tween", 0.35, 0.75)}>
                    <SectionHeader title="Certifications" label="// certifications" isDark={isDark} />
                    <div className="space-y-4">
                      {data.certifications.map((cert, idx) => (
                        <SpotlightCard key={idx} isDark={isDark} className="p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4">
                          <div
                            className={`w-10 h-10 min-w-[40px] max-w-[40px] min-h-[40px] max-h-[40px] aspect-square rounded-xl ${theme.accentBgLight} border ${theme.borderAccent} ${theme.accentLight} flex items-center justify-center flex-shrink-0 mt-0.5`}
                          >
                            <Award size={18} className="w-[18px] h-[18px] flex-shrink-0 block" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`font-bold ${theme.textHeader} text-sm tracking-tight leading-snug`}>{cert.name}</h4>
                            <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400 font-mono-brand">
                              <span>{cert.issuer}</span>
                              <span>•</span>
                              <span>{cert.year}</span>
                            </div>
                          </div>
                        </SpotlightCard>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.section>

            {/* ═════ Contact ═════ */}
            <motion.section
              id="contact"
              className="py-14 sm:py-20 lg:py-24 scroll-mt-20 overflow-hidden w-full max-w-full"
              variants={staggerContainer()}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
            >
              <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
                <SectionHeader title="Let's Connect" label="// contact" isDark={isDark} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 max-w-[760px]">
                  {[
                    { icon: Mail, label: 'Email', value: data.profile.email, href: `mailto:${data.profile.email}` },
                    { icon: Phone, label: 'Phone', value: data.profile.phone || '+91 9552201705', href: `tel:${(data.profile.phone || '+919552201705').replace(/\s+/g, '')}` },
                    { icon: Linkedin, label: 'LinkedIn', value: 'mohit-bellwani', href: data.profile.linkedin },
                    { icon: Github, label: 'GitHub', value: 'mohitbellwani', href: data.profile.github },
                    { icon: FileDownIcon, label: 'Resume', value: 'Download PDF (V13)', href: data.profile.resume, download: data.profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf' },
                  ].map((item, i) => (
                    <SpotlightCard key={i} isDark={isDark} className="p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4">
                      <div className={`w-11 h-11 min-w-[44px] max-w-[44px] min-h-[44px] max-h-[44px] aspect-square rounded-xl ${theme.accentBgLight} border ${theme.borderAccent} flex items-center justify-center ${theme.accentLight} flex-shrink-0`}>
                        <item.icon size={18} className="w-[18px] h-[18px] flex-shrink-0 block" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-[10px] ${theme.textMuted} uppercase tracking-[1.5px] font-mono-brand font-semibold mb-0.5`}>
                          {item.label}
                        </div>
                        <div className="text-sm font-medium">
                          {item.href ? (
                            <a
                              href={item.href}
                              download={item.download || undefined}
                              target={item.href.startsWith('mailto') || item.href.startsWith('tel') ? undefined : '_blank'}
                              rel="noreferrer"
                              className={`${theme.textHeader} no-underline hover:${isDark ? 'text-cyan-400' : 'text-[#d97706]'} transition-colors`}
                            >
                              {item.value}
                            </a>
                          ) : (
                            item.value
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>

                {/* Open to Work Badge */}
                <div className={`inline-flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-2.5 rounded-xl border ${theme.borderAccent} ${theme.accentBgLight} ${theme.accentLight} font-mono-brand text-[11px] sm:text-xs mt-10 max-w-full flex-wrap`}>
                  <span className={`w-2.5 h-2.5 rounded-full ${isDark ? 'bg-[#00e5ff]' : 'bg-[#f59e0b]'} animate-pulse flex-shrink-0`} />
                  <span className="break-words">Open to Roles — Applied AI Engineer / Production Support / Full Stack</span>
                </div>
              </div>
            </motion.section>
          </>
        )}

        {/* Footer */}
        <div className="max-w-[1100px] 2xl:max-w-[1360px] mx-auto px-6">
          <Footer isDark={isDark} />
        </div>
      </main>

      {/* CSS Keyframes for Orbital Logo */}
      <style>{`
        @keyframes hexRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes gradientShift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
      `}</style>
    </div>
  );
}
