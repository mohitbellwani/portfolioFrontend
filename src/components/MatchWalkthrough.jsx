import React, { useState, useEffect } from 'react';
import { Sparkles, ChevronRight, ChevronLeft, X, Check } from 'lucide-react';

const START_STEPS = [
  {
    emoji: '🎨',
    title: 'Pick Your Theme!',
    description:
      'Tap the top-left button to switch between 5 magical worlds like Mermaid Lagoon, Candy Unicorn, or Starlight Princess!',
    tip: 'Top-left dropdown',
  },
  {
    emoji: '🌟',
    title: 'Choose Your Level',
    description:
      'Pick Easy (6 pairs) to warm up, or challenge yourself with Medium (8 pairs) and Hard (10 pairs)!',
    tip: 'Easy • Medium • Hard',
  },
  {
    emoji: '🏆',
    title: 'See Your Best Times',
    description:
      'Tap the History button in the top bar anytime to see your fastest time scores and past games!',
    tip: 'History button at top',
  },
  {
    emoji: '▶️',
    title: 'Press Start Game!',
    description:
      'Your timer stays at 0:00 until you tap Start Game! Ready whenever you are!',
    tip: 'Big Start Game button',
  },
];

const PLAY_STEPS = [
  {
    emoji: '🃏',
    title: 'Flip Two Sparkly Cards',
    description:
      'Tap any two cards on the board to flip them over and peek at the cute pictures inside!',
    tip: 'Tap 2 cards',
  },
  {
    emoji: '💖',
    title: 'Match the Pairs!',
    description:
      'If the two pictures are the same, they burst with sparkles! If not, remember where they hide for your next turn.',
    tip: 'Find all pairs',
  },
  {
    emoji: '⏱️',
    title: 'Beat Your Best Time',
    description:
      'Your Time Taken is your score! Match every pair as fast as you can to set a New Best Time.',
    tip: 'Timer pauses during guide',
  },
  {
    emoji: '🎵',
    title: 'Music & Restart',
    description:
      'Tap the Music button to turn the cute melody on or off, or tap Restart for a brand new board anytime!',
    tip: 'Top-right buttons',
  },
];

export default function MatchWalkthrough({
  isOpen,
  screen,
  onClose,
  accentGradient,
  buttonGradient,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const steps = screen === 'start' ? START_STEPS : PLAY_STEPS;

  useEffect(() => {
    if (isOpen) {
      setStepIdx(0);
    }
  }, [isOpen, screen]);

  if (!isOpen) return null;

  const current = steps[stepIdx] || steps[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-purple-950/45 backdrop-blur-sm p-3 sm:p-4">
      <div className="relative w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl border-4 border-pink-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Row: Screen label + Step counter + Close */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 border border-pink-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-purple-600">
            <Sparkles className="w-3.5 h-3.5 text-pink-500" />
            {screen === 'start' ? 'Start Screen Guide' : 'How to Play'} • {stepIdx + 1}/
            {steps.length}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Skip walkthrough"
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-purple-400 hover:text-purple-700 hover:bg-purple-50 cursor-pointer"
          >
            <span>Skip</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Content */}
        <div className="mt-4 text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-50 to-purple-100 border-2 border-pink-200 flex items-center justify-center text-4xl shadow-sm">
            {current.emoji}
          </div>

          <h3
            className={`mt-3 text-xl sm:text-2xl font-extrabold bg-gradient-to-r ${accentGradient} bg-clip-text text-transparent`}
          >
            {current.title}
          </h3>

          <p className="mt-2 text-sm sm:text-base font-bold text-purple-700 leading-relaxed">
            {current.description}
          </p>

          <div className="mt-3 inline-block rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-extrabold text-amber-700">
            💡 {current.tip}
          </div>
        </div>

        {/* Step Dots */}
        <div className="mt-5 flex justify-center gap-1.5">
          {steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStepIdx(idx)}
              aria-label={`Go to step ${idx + 1}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                idx === stepIdx
                  ? `w-7 bg-gradient-to-r ${buttonGradient}`
                  : 'w-2.5 bg-purple-200 hover:bg-purple-300'
              }`}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className={`flex items-center gap-1 rounded-full px-4 py-2.5 text-sm font-extrabold transition-all ${
              isFirst
                ? 'opacity-0 pointer-events-none'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100 cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              className={`flex items-center gap-1.5 rounded-full bg-gradient-to-r ${buttonGradient} px-6 py-2.5 text-white font-extrabold text-sm shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer`}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className={`flex items-center gap-1.5 rounded-full bg-gradient-to-r ${buttonGradient} px-6 py-2.5 text-white font-extrabold text-sm shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer`}
            >
              <Check className="w-4 h-4" />
              Got It! ✨
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
