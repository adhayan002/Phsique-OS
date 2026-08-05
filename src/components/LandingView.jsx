import React, { useState, useEffect } from 'react';
import { Button, AceternityMagicButton, AceternityShimmerButton } from './ui/button';
import { Card } from './ui/card';
import CurrencyTag from './ui/CurrencyTag';
import {
  Sparkles,
  Dumbbell,
  Utensils,
  ArrowUpRight,
  Play,
  UserCheck,
  ShieldCheck,
  X,
  Check,
  Maximize2,
  Minimize2,
  Zap,
} from 'lucide-react';

export function LandingView({ onSignInGoogle, onTryDemo, onStartDemo }) {
  const [activeSlide, setActiveSlide] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [expandedCard, setExpandedCard] = useState(null);

  const handleDemoClick = onTryDemo || onStartDemo;

  const SLIDES = [
    {
      id: 0,
      title: 'Fuel & Stock Studio',
      badge: 'Diet & Budget Engine',
      gradient: 'from-[#9b51e0]/25 via-purple-900/30 to-[#121215]',
      borderColor: 'border-purple-500/40',
      icon: Utensils,
      stat1: '₹169/day',
      label1: 'Daily Spend',
      stat2: '140g P',
      label2: 'Macro Target',
      desc: 'Interactive 3-Meal Split with live grocery cost calculation & stock checklist.',
    },
    {
      id: 1,
      title: 'Coach Gemini AI',
      badge: 'Live Intelligence',
      gradient: 'from-[#9b51e0] via-[#8b31d0] to-[#6b21a8]',
      borderColor: 'border-purple-400',
      icon: Sparkles,
      stat1: '100%',
      label1: 'Personalized',
      stat2: '24/7',
      label2: 'AI Coach',
      desc: 'Evidence-based bodybuilding, progressive overload & recovery protocols.',
    },
    {
      id: 2,
      title: 'Hypertrophy Split',
      badge: '5-Day Push/Pull/Legs',
      gradient: 'from-purple-900/40 via-[#9b51e0]/20 to-[#121215]',
      borderColor: 'border-purple-500/40',
      icon: Dumbbell,
      stat1: '5 Days',
      label1: 'Weekly Split',
      stat2: '100%',
      label2: 'Customizable',
      desc: 'Target weight tracking per set with muscle group tag breakdown.',
    },
  ];

  // Auto-rotate hero slides every 3.5 seconds
  useEffect(() => {
    if (isPaused || expandedCard) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused, expandedCard, SLIDES.length]);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-inter relative overflow-hidden flex flex-col justify-between selection:bg-purple-500/20 selection:text-purple-200">
      {/* Ambient Backdrops */}
      <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[350px] bg-purple-600/15 blur-[140px] rounded-full pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[300px] bg-purple-900/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Navbar */}
      <header className="px-3.5 sm:px-8 py-3.5 sm:py-5 flex items-center justify-between border-b border-white/10 relative z-20 max-w-7xl mx-auto w-full gap-2 sm:gap-6">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-xl bg-gradient-to-br from-[#9b51e0] to-[#7b2cbf] text-white flex items-center justify-center font-unbounded font-black text-xs sm:text-base shadow-lg shadow-purple-500/30">
            P
          </div>
          <div className="min-w-0">
            <div className="font-unbounded text-[10px] sm:text-xs font-bold tracking-widest text-[#9b51e0] whitespace-nowrap">
              PHYSIQUE OS
            </div>
            <div className="text-[8.5px] sm:text-[10px] text-zinc-400 font-sans tracking-wider whitespace-nowrap hidden min-[360px]:block max-w-[130px] sm:max-w-none truncate">
              AI Protocol & Budget Engine
            </div>
          </div>
        </div>

        {/* Tech Partner Ticker */}
        <div className="hidden xl:flex items-center gap-4 xl:gap-6 text-[10px] xl:text-[11px] font-sans font-semibold text-zinc-500 uppercase tracking-widest shrink-0">
          <span className="hover:text-zinc-300 transition-colors cursor-default flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#9b51e0]" /> GEMINI AI
          </span>
          <span>·</span>
          <span className="hover:text-zinc-300 transition-colors cursor-default">SUPABASE</span>
          <span>·</span>
          <span className="hover:text-zinc-300 transition-colors cursor-default">SHADCN / UI</span>
          <span>·</span>
          <span className="hover:text-zinc-300 transition-colors cursor-default">TAILWIND CSS</span>
        </div>

        {/* Aceternity UI Top Nav Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <AceternityShimmerButton onClick={handleDemoClick} icon={Play}>
            <span className="hidden min-[380px]:inline">Guest Demo</span>
            <span className="min-[380px]:hidden">Demo</span>
          </AceternityShimmerButton>

          <AceternityMagicButton onClick={onSignInGoogle} icon={UserCheck}>
            Sign In
          </AceternityMagicButton>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 py-8 sm:py-12 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

          {/* Left Column: Headline & Action Buttons */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#9b51e0] inline-block animate-ping" />
              Flexible Plan customized for you
            </div>

            <h1 className="font-unbounded text-3xl sm:text-4xl xl:text-5xl font-black text-zinc-100 leading-[1.15] tracking-tight">
              Protocols Built With <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 via-purple-200 to-[#9b51e0]">AI, Tailored to You</span>
            </h1>

            <p className="text-xs sm:text-sm text-zinc-400 font-sans leading-relaxed max-w-xl">
              AI-generated 5-day gym splits, customizable 3-meal splits, automated grocery budget tracking in INR (₹), and live coaching advice powered by Google Gemini AI.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <AceternityShimmerButton onClick={onTryDemo} icon={ArrowUpRight}>
                Documentation
              </AceternityShimmerButton>

              <AceternityMagicButton onClick={onSignInGoogle} icon={ArrowUpRight}>
                Get Started
              </AceternityMagicButton>
            </div>
          </div>

          {/* Right Column: Hero Carousel */}
          <div
            className="lg:col-span-6 space-y-4"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 items-center">
              {SLIDES.map((slide, idx) => {
                const isFeatured = idx === activeSlide;
                const Icon = slide.icon;
                return (
                  <div
                    key={slide.id}
                    onClick={() => setActiveSlide(idx)}
                    className={`cursor-pointer rounded-2xl border p-3 sm:p-4 transition-all duration-300 flex flex-col justify-between h-28 sm:h-32 ${isFeatured
                      ? `${slide.borderColor} bg-gradient-to-br ${slide.gradient} shadow-lg shadow-purple-500/20 scale-[1.03]`
                      : 'border-white/10 bg-[#121215]/80 opacity-70 hover:opacity-100 hover:border-white/20'
                      }`}
                  >
                    <div className="flex justify-between items-start">
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center ${isFeatured ? 'bg-white/20 text-white' : 'bg-white/5 text-zinc-400'
                          }`}
                      >
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400">0{idx + 1}</span>
                    </div>

                    <div>
                      <div className="text-[10px] font-sans font-bold text-purple-300 uppercase tracking-wider">
                        {slide.badge}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-zinc-100 font-sans truncate">
                        {slide.title}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Featured Active Card Display */}
            {SLIDES[activeSlide] && (
              <Card className="border-purple-500/30 bg-[#121215]/90 p-5 rounded-2xl shadow-xl relative overflow-hidden transition-all duration-300">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="text-[10px] font-sans font-bold text-[#9b51e0] uppercase tracking-widest">
                      {SLIDES[activeSlide].badge}
                    </div>
                    <div className="text-base sm:text-lg font-bold font-sans text-zinc-100">
                      {SLIDES[activeSlide].title}
                    </div>
                  </div>

                  <button
                    onClick={() => setExpandedCard(SLIDES[activeSlide])}
                    className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-zinc-400 hover:text-white transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-zinc-400 font-sans mb-4">{SLIDES[activeSlide].desc}</p>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-sm font-extrabold text-[#9b51e0]">
                      {SLIDES[activeSlide].stat1}
                    </div>
                    <div className="text-[10px] text-zinc-400 font-sans">
                      {SLIDES[activeSlide].label1}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-sm font-extrabold text-[#00D4FF]">
                      {SLIDES[activeSlide].stat2}
                    </div>
                    <div className="text-[10px] text-zinc-400 font-sans">
                      {SLIDES[activeSlide].label2}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Footer Features Banner */}
      <footer className="border-t border-white/10 bg-[#09090b]/80 py-4 px-6 sm:px-8 relative z-20 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Google Auth RLS', desc: 'User-scoped database security' },
            { label: 'Gemini AI Coach', desc: 'Evidence-based protocols' },
            { label: 'Budget Tracker', desc: 'Daily grocery cost calculator' },
            { label: 'Real-Time Sync', desc: 'Supabase cloud architecture' },
          ].map((item, idx) => (
            <div key={idx} className="space-y-0.5">
              <div className="text-xs font-bold font-sans text-zinc-200">{item.label}</div>
              <div className="text-[10px] text-zinc-400 font-sans">{item.desc}</div>
            </div>
          ))}
        </div>
      </footer>

      {/* Modal for Expanded Card */}
      {expandedCard && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#121215] border border-purple-500/40 rounded-2xl p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setExpandedCard(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-xs font-bold text-purple-300 uppercase tracking-widest">
              {expandedCard.badge}
            </div>
            <h3 className="text-xl font-extrabold text-zinc-100 font-sans">{expandedCard.title}</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">{expandedCard.desc}</p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-base font-extrabold text-[#9b51e0]">{expandedCard.stat1}</div>
                <div className="text-[10px] text-zinc-400 font-sans">{expandedCard.label1}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-base font-extrabold text-[#00D4FF]">{expandedCard.stat2}</div>
                <div className="text-[10px] text-zinc-400 font-sans">{expandedCard.label2}</div>
              </div>
            </div>

            <Button className="w-full bg-[#9b51e0] hover:bg-[#8b31d0]" onClick={() => setExpandedCard(null)}>
              Close Expand View
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
