import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X } from 'lucide-react';

const START_STEPS = [
  {
    selector: '[data-tour="theme-dropdown"]',
    title: '🎨 Pick Your Theme!',
    desc: 'Tap here to switch between 5 magical worlds like Mermaid Lagoon or Candy Unicorn.',
  },
  {
    selector: '[data-tour="start-difficulty"]',
    title: '🌟 Choose Your Level',
    desc: 'Pick Easy (6 pairs) to warm up, or try Medium (8 pairs) and Hard (10 pairs)!',
  },
  {
    selector: '[data-tour="history-btn"]',
    title: '🏆 Best Times & History',
    desc: 'Tap here anytime to see your fastest time scores and past games.',
  },
  {
    selector: '[data-tour="start-btn"]',
    title: '▶️ Press Start Game!',
    desc: 'Your timer stays at 0:00 until you tap Start Game! Ready when you are!',
  },
];

const PLAY_STEPS = [
  {
    selector: '[data-tour="play-board"]',
    compactCutout: true,
    title: '🃏 Flip Two Sparkly Cards',
    desc: 'Tap any two 3D cards on the board to peek inside and find matching pairs!',
  },
  {
    selector: '[data-tour="play-timer"]',
    title: '⏱️ Beat Your Best Time',
    desc: 'Your Time Taken is your score! Match all pairs as fast as you can.',
  },
  {
    selector: '[data-tour="play-pairs"]',
    title: '💖 Pairs & Moves',
    desc: 'Watch how many pairs you have found so far.',
  },
  {
    selector: '[data-tour="play-music"]',
    title: '🎵 Cute Music',
    desc: 'Tap here anytime to turn the cute music and sparkle sounds on or off.',
  },
  {
    selector: '[data-tour="play-restart"]',
    title: '🔄 New Board Anytime',
    desc: 'Tap here whenever you want to shuffle a fresh new board!',
  },
];

const VICTORY_STEPS = [
  {
    selector: '[data-tour="victory-score"]',
    title: '⏱️ Your Final Score!',
    desc: 'See your Time Score, pairs matched, and total moves for this round!',
  },
  {
    selector: '[data-tour="victory-actions"]',
    title: '🎉 Play Again or Level Up',
    desc: 'Tap Play Again to beat your time, or try the next difficulty level!',
  },
];

const HISTORY_STEPS = [
  {
    selector: '[data-tour="history-best"]',
    title: '🏆 Best Time Records',
    desc: 'Your fastest time for Easy, Medium, and Hard is saved here!',
  },
  {
    selector: '[data-tour="history-list"]',
    title: '📜 Past Game Scores',
    desc: 'Every finished round shows the theme, level, moves, and time score.',
  },
  {
    selector: '[data-tour="history-done"]',
    title: '✨ Back to Game',
    desc: 'Tap Done anytime to return to your game.',
  },
];

function findVisibleTarget(selector) {
  if (typeof document === 'undefined') return null;
  const nodes = document.querySelectorAll(selector);
  for (const el of nodes) {
    const st = window.getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4) return el;
  }
  return null;
}

export default function MatchWalkthrough({
  isOpen,
  screen,
  onClose,
  buttonGradient,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [layout, setLayout] = useState(null);
  const popRef = useRef(null);

  const activeSteps =
    screen === 'start'
      ? START_STEPS
      : screen === 'history'
        ? HISTORY_STEPS
        : screen === 'victory'
          ? VICTORY_STEPS
          : PLAY_STEPS;
  const safeIdx = Math.min(stepIdx, activeSteps.length - 1);
  const current = activeSteps[safeIdx] || activeSteps[0];

  useEffect(() => {
    if (isOpen) {
      setStepIdx(0);
    }
  }, [isOpen, screen]);

  const computeLayout = useCallback(() => {
    if (!isOpen || !current) return;
    const el = findVisibleTarget(current.selector);
    const vw = window.innerWidth || 375;
    const vh = window.innerHeight || 667;
    const popW = Math.min(320, vw - 24);
    const popH = popRef.current ? popRef.current.offsetHeight : 176;

    if (!el) {
      setLayout({
        cutout: null,
        popLeft: Math.round((vw - popW) / 2),
        popTop: Math.round((vh - popH) / 2),
        popW,
        arrowDir: null,
        arrowLeft: 0,
      });
      return;
    }

    const r = el.getBoundingClientRect();
    let cx = r.left;
    let cy = r.top;
    let cw = r.width;
    let ch = r.height;

    if (current.compactCutout) {
      const maxAvailH = Math.max(160, vh - r.top - popH - 36);
      cw = Math.min(r.width - 24, 380);
      ch = Math.min(r.height * 0.72, maxAvailH);
      cx = r.left + (r.width - cw) / 2;
      cy = r.top + 10;
    } else {
      const pad = 6;
      cx = Math.max(4, r.left - pad);
      cy = Math.max(4, r.top - pad);
      cw = Math.min(vw - cx - 4, r.width + pad * 2);
      ch = Math.min(vh - cy - 4, r.height + pad * 2);
    }

    const targetCenterX = cx + cw / 2;
    const popLeft = Math.max(12, Math.min(vw - popW - 12, targetCenterX - popW / 2));
    const arrowLeft = Math.max(18, Math.min(popW - 26, targetCenterX - popLeft - 8));

    const spaceBelow = vh - (cy + ch);
    const spaceAbove = cy;

    let popTop;
    let arrowDir = null;

    if (spaceBelow >= popH + 18) {
      popTop = cy + ch + 12;
      arrowDir = 'up';
    } else if (spaceAbove >= popH + 18) {
      popTop = cy - popH - 12;
      arrowDir = 'down';
    } else {
      popTop = Math.max(12, Math.min(vh - popH - 12, vh - popH - 16));
      arrowDir = null;
    }

    setLayout({
      cutout: { left: cx, top: cy, width: cw, height: ch },
      popLeft,
      popTop,
      popW,
      arrowDir,
      arrowLeft,
    });
  }, [isOpen, current]);

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(computeLayout);
    const timer = window.setTimeout(computeLayout, 80);
    window.addEventListener('resize', computeLayout);
    window.addEventListener('scroll', computeLayout, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', computeLayout);
      window.removeEventListener('scroll', computeLayout, true);
    };
  }, [isOpen, safeIdx, screen, computeLayout]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        if (safeIdx < activeSteps.length - 1) setStepIdx((i) => i + 1);
        else onClose();
      } else if (e.key === 'ArrowLeft' && safeIdx > 0) {
        setStepIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, safeIdx, activeSteps.length, onClose]);

  if (!isOpen) return null;

  const isFirst = safeIdx === 0;
  const isLast = safeIdx === activeSteps.length - 1;

  return (
    <div
      className="fixed inset-0 z-50"
      onClick={onClose}
    >
      {/* Dim backdrop when no cutout is available */}
      {!layout?.cutout && <div className="fixed inset-0 bg-purple-950/65" />}

      {/* Sharp Unblurred Spotlight Cutout */}
      {layout?.cutout && (
        <div
          className="fixed z-50 pointer-events-none rounded-2xl border-[3px] border-amber-300 transition-all duration-200 ease-out"
          style={{
            left: layout.cutout.left,
            top: layout.cutout.top,
            width: layout.cutout.width,
            height: layout.cutout.height,
            boxShadow:
              '0 0 0 9999px rgba(24, 10, 46, 0.68), 0 0 24px rgba(251, 191, 36, 0.75)',
          }}
        />
      )}

      {/* Floating Arrow Callout Popover */}
      <div
        ref={popRef}
        onClick={(e) => e.stopPropagation()}
        className="fixed z-[51] rounded-2xl bg-white border-2 border-amber-300 shadow-2xl p-3.5 sm:p-4 flex flex-col gap-2.5 transition-all duration-200 ease-out"
        style={{
          left: layout ? layout.popLeft : 12,
          top: layout ? layout.popTop : 80,
          width: layout ? layout.popW : 300,
        }}
      >
        {/* Triangle Arrow */}
        {layout?.arrowDir === 'up' && (
          <div
            className="absolute -top-[10px] w-0 h-0 border-l-[9px] border-r-[9px] border-b-[10px] border-l-transparent border-r-transparent border-b-amber-300"
            style={{ left: layout.arrowLeft }}
          />
        )}
        {layout?.arrowDir === 'down' && (
          <div
            className="absolute -bottom-[10px] w-0 h-0 border-l-[9px] border-r-[9px] border-t-[10px] border-l-transparent border-r-transparent border-t-amber-300"
            style={{ left: layout.arrowLeft }}
          />
        )}

        {/* Head: Step Pill + Title + Close X */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-pink-100 border border-pink-300 text-pink-700 shrink-0">
              {safeIdx + 1} / {activeSteps.length}
            </span>
            <span className="text-sm sm:text-base font-extrabold text-purple-900 leading-tight">
              {current.title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-6 h-6 rounded-full bg-purple-50 text-purple-500 hover:bg-pink-100 hover:text-purple-800 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm font-semibold text-purple-700 leading-snug">
          {current.desc}
        </p>

        {/* Footer: Numbered Dots + Back / Next */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-purple-100">
          <div className="flex items-center gap-1">
            {activeSteps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIdx(idx)}
                aria-label={`Step ${idx + 1}`}
                className={`w-5 h-5 rounded-full text-[11px] font-extrabold flex items-center justify-center transition-all cursor-pointer ${
                  idx === safeIdx
                    ? `bg-gradient-to-r ${buttonGradient} text-white shadow-sm scale-110`
                    : 'bg-purple-100 text-purple-500 hover:bg-purple-200'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-extrabold hover:bg-purple-100 cursor-pointer"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((i) => Math.min(activeSteps.length - 1, i + 1));
              }}
              className={`px-3.5 py-1.5 rounded-full bg-gradient-to-r ${buttonGradient} text-white text-xs font-extrabold shadow-md hover:scale-105 active:scale-95 transition-transform cursor-pointer`}
            >
              {isLast ? 'Got it ✓' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
