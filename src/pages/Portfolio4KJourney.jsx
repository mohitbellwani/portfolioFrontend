import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Download,
  Sparkles,
  Sun,
  Moon,
  Layers,
  Camera,
  RotateCcw,
  Maximize2,
  ExternalLink,
  Github,
  Linkedin
} from 'lucide-react';
import LitCubeGrid from '../components/LitCubeGrid';
import { INITIAL_RESUME_DATA } from '../data/resumeData';

export default function Portfolio4KJourney() {
  const [isDark, setIsDark] = useState(true);
  const [cameraAngle, setCameraAngle] = useState('isometric'); // 'isometric' | 'topDown' | 'horizon'
  const [waveSpeed, setWaveSpeed] = useState(1.0);
  const [showHud, setShowHud] = useState(true);
  const gridRef = useRef(null);

  const { profile } = INITIAL_RESUME_DATA;

  const handleTriggerShockwave = () => {
    if (gridRef.current) {
      gridRef.current.triggerShockwave(0, 0);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden select-none font-sans ${
        isDark ? 'bg-[#030712] text-slate-100' : 'bg-[#f8fafc] text-slate-800'
      }`}
      style={{ fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* 3D Lit Cube Grid Canvas */}
      <LitCubeGrid
        ref={gridRef}
        isDark={isDark}
        interactive={true}
        fullScreen={true}
        cameraAngle={cameraAngle}
        waveSpeed={waveSpeed}
        bloomIntensity={isDark ? 1.45 : 0.9}
      />

      {/* Top Floating Glass Bar */}
      <header
        className={`absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 sm:px-8 py-4 transition-all duration-300 ${
          showHud ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        {/* Left: Back to portfolio & title */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold no-underline border backdrop-blur-xl transition-all duration-200 ${
              isDark
                ? 'bg-slate-900/75 border-slate-700/60 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 shadow-[0_4px_20px_rgba(0,0,0,0.5)]'
                : 'bg-white/80 border-slate-300/80 text-slate-800 hover:border-blue-500 hover:text-blue-600 shadow-sm'
            }`}
          >
            <ArrowLeft size={16} />
            <span>Main Portfolio</span>
          </a>

          <div
            className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono backdrop-blur-md ${
              isDark
                ? 'bg-slate-950/60 border-slate-800 text-cyan-400'
                : 'bg-white/60 border-slate-200 text-blue-600'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>4K LIT MATRIX • THREE.JS 187</span>
          </div>
        </div>

        {/* Right: Camera Angle & Theme Controls */}
        <div className="flex items-center gap-2">
          {/* Camera View Switcher */}
          <div
            className={`flex items-center p-1 rounded-xl border backdrop-blur-xl ${
              isDark ? 'bg-slate-900/75 border-slate-700/60' : 'bg-white/80 border-slate-300/80'
            }`}
          >
            <button
              onClick={() => setCameraAngle('isometric')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                cameraAngle === 'isometric'
                  ? isDark
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-blue-500/15 text-blue-600 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Isometric 45° Perspective"
            >
              Isometric
            </button>
            <button
              onClick={() => setCameraAngle('topDown')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                cameraAngle === 'topDown'
                  ? isDark
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-blue-500/15 text-blue-600 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Top-Down Matrix View"
            >
              Top-Down
            </button>
            <button
              onClick={() => setCameraAngle('horizon')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                cameraAngle === 'horizon'
                  ? isDark
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-blue-500/15 text-blue-600 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Horizon Low-Angle View"
            >
              Horizon
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className={`p-2 rounded-xl border backdrop-blur-xl transition-all duration-200 ${
              isDark
                ? 'bg-slate-900/75 border-slate-700/60 text-amber-400 hover:border-amber-400/50'
                : 'bg-white/80 border-slate-300/80 text-slate-700 hover:border-blue-500'
            }`}
            title="Toggle Dark / Light Theme"
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className={`hidden sm:flex p-2 rounded-xl border backdrop-blur-xl transition-all duration-200 ${
              isDark
                ? 'bg-slate-900/75 border-slate-700/60 text-slate-300 hover:text-white'
                : 'bg-white/80 border-slate-300/80 text-slate-600 hover:text-black'
            }`}
            title="Toggle Fullscreen"
          >
            <Maximize2 size={17} />
          </button>
        </div>
      </header>

      {/* Floating Interactive Action Bar (Right side on desktop, bottom-right on mobile) */}
      <div
        className={`absolute bottom-24 sm:bottom-8 right-4 sm:right-8 z-20 flex flex-col gap-2.5 transition-all duration-300 ${
          showHud ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* Trigger Shockwave */}
        <button
          onClick={handleTriggerShockwave}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-xs sm:text-sm backdrop-blur-xl shadow-lg transition-all duration-200 active:scale-95 ${
            isDark
              ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 hover:border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.25)]'
              : 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <Sparkles size={16} />
          <span>Shockwave Ripple</span>
        </button>

        {/* Speed toggle */}
        <button
          onClick={() => setWaveSpeed(waveSpeed === 1.0 ? 1.8 : 1.0)}
          className={`flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs font-mono backdrop-blur-xl transition-all ${
            isDark
              ? 'bg-slate-900/75 border-slate-700/60 text-slate-300 hover:border-slate-500'
              : 'bg-white/80 border-slate-300/80 text-slate-700 hover:border-slate-400'
          }`}
        >
          <span>WAVE PULSE:</span>
          <span className="font-bold text-cyan-400 ml-2">{waveSpeed > 1 ? 'DYNAMIC' : 'RELAXED'}</span>
        </button>
      </div>

      {/* Bottom Center Floating Credential Card */}
      <div
        className={`absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 w-[92%] sm:w-auto max-w-xl transition-all duration-300 ${
          showHud ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div
          className={`p-4 sm:p-5 rounded-2xl border backdrop-blur-2xl transition-all duration-300 shadow-2xl ${
            isDark
              ? 'bg-slate-950/80 border-slate-800/80 shadow-[0_10px_40px_rgba(0,0,0,0.8)]'
              : 'bg-white/85 border-slate-200/80 shadow-[0_10px_30px_rgba(0,0,0,0.1)]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight">Mohit Bellwani</h1>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                    isDark
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                      : 'bg-blue-500/10 border-blue-500/20 text-blue-600'
                  }`}
                >
                  SPIT Mumbai (3rd Rank)
                </span>
              </div>
              <p
                className={`text-xs mt-1 ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                Applied AI & Full-Stack Systems • 10+ Production Deployments • Arka Fincap LOS • SMB Catalyst
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <a
                href={profile.resume}
                download={profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold no-underline border transition-all ${
                  isDark
                    ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-cyan-300'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Download size={14} />
                <span>Resume (V13)</span>
              </a>

              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className={`p-1.5 rounded-lg border transition-all ${
                  isDark
                    ? 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
                    : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-black'
                }`}
              >
                <Github size={15} />
              </a>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className={`p-1.5 rounded-lg border transition-all ${
                  isDark
                    ? 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
                    : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-black'
                }`}
              >
                <Linkedin size={15} />
              </a>
            </div>
          </div>

          {/* Interactive Hint */}
          <div
            className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[11px] ${
              isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'
            }`}
          >
            <span>Hover or drag cursor across grid to elevate & illuminate nodes • Click anywhere for shockwave</span>
            <button
              onClick={() => setShowHud(!showHud)}
              className="text-xs hover:underline ml-2"
            >
              Hide HUD
            </button>
          </div>
        </div>
      </div>

      {/* Floating Unhide button when HUD is hidden */}
      {!showHud && (
        <button
          onClick={() => setShowHud(true)}
          className={`absolute top-4 right-4 z-20 px-3 py-1.5 rounded-xl border text-xs font-semibold backdrop-blur-xl ${
            isDark
              ? 'bg-slate-900/80 border-slate-700 text-cyan-300'
              : 'bg-white/80 border-slate-300 text-blue-600'
          }`}
        >
          Show HUD
        </button>
      )}
    </div>
  );
}
