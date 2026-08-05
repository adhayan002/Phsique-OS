import React, { useState, memo } from 'react';
import { AceternityMagicButton, AceternityShimmerButton } from './ui/button';
import {
  LayoutDashboard,
  UtensilsCrossed,
  UserCheck,
  LogOut,
  Wand2,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const Navbar = memo(function Navbar({
  activeView,
  onViewChange,
  onOpenGeminiModal,
  onOpenOnboardingModal,
  user,
  onSignInGoogle,
  onSignOut,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view) => {
    onViewChange(view);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#09090b]/90 border-b border-white/10 px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#9b51e0] to-[#7b2cbf] text-white flex items-center justify-center font-unbounded font-black text-xs sm:text-base shadow-md shadow-purple-500/20 shrink-0">
            {user?.user_metadata?.full_name ? user.user_metadata.full_name[0] : 'P'}
          </div>
          <div className="min-w-0">
            <div className="font-unbounded text-[10px] sm:text-xs font-bold tracking-widest text-[#9b51e0] truncate">
              PHYSIQUE OS
            </div>
            <div className="text-[8.5px] sm:text-[10px] text-zinc-400 font-sans tracking-wider truncate max-w-[110px] sm:max-w-none">
              {user?.user_metadata?.full_name || 'Adhayan Sharma'}
            </div>
          </div>
        </div>

        {/* Desktop View Switcher Pills (Centered) */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-1.5 bg-[#121215] border border-white/10 p-1 rounded-xl shadow-lg">
          <button
            onClick={() => onViewChange('dash')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all ${
              activeView === 'dash'
                ? 'bg-[#9b51e0] text-white font-bold shadow-md shadow-purple-500/30'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </button>

          <button
            onClick={() => onViewChange('fuel')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-sans font-semibold transition-all ${
              activeView === 'fuel'
                ? 'bg-[#9b51e0] text-white font-bold shadow-md shadow-purple-500/30'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Fuel & Stock Studio
          </button>
        </div>

        {/* Desktop Right Action Buttons (Aceternity UI Buttons) */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <AceternityMagicButton onClick={onOpenOnboardingModal} icon={Wand2}>
            AI Setup Wizard
          </AceternityMagicButton>

          {user ? (
            <div className="flex items-center gap-2 bg-[#121215] border border-white/10 px-3.5 py-2 rounded-xl text-xs text-zinc-200 shadow-sm">
              <span className="font-bold text-zinc-200">{user.email?.split('@')[0]}</span>
              <button
                onClick={onSignOut}
                className="text-zinc-400 hover:text-red-400 ml-1 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <AceternityShimmerButton onClick={onSignInGoogle} icon={UserCheck}>
              Sign In
            </AceternityShimmerButton>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden w-9 h-9 rounded-xl border border-white/10 bg-[#121215] flex items-center justify-center text-zinc-300 hover:text-white"
          aria-label="Open Mobile Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* MOBILE SIDEBAR DRAWER OVERLAY */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-end md:hidden animate-in fade-in duration-200">
          <div className="w-4/5 max-w-xs bg-[#121215] border-l border-white/10 h-full p-5 flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300">
            {/* Top Drawer Header */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#9b51e0] to-[#7b2cbf] text-white flex items-center justify-center font-unbounded font-bold text-sm">
                    P
                  </div>
                  <div>
                    <div className="font-unbounded text-xs font-bold text-[#9b51e0]">PHYSIQUE OS</div>
                    <div className="text-[10px] text-zinc-400 font-sans">Mobile Navigation</div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="space-y-2">
                <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-zinc-500 px-1">
                  Views
                </div>
                <button
                  onClick={() => handleNavClick('dash')}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-sans font-semibold transition-all ${
                    activeView === 'dash'
                      ? 'bg-[#9b51e0] text-white font-bold shadow-md shadow-purple-500/30'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-white/50" />
                </button>

                <button
                  onClick={() => handleNavClick('fuel')}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-sans font-semibold transition-all ${
                    activeView === 'fuel'
                      ? 'bg-[#9b51e0] text-white font-bold shadow-md shadow-purple-500/30'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <UtensilsCrossed className="w-4 h-4" />
                    Fuel & Stock Studio
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-white/50" />
                </button>
              </div>

              {/* Quick Actions */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-zinc-500 px-1">
                  AI Protocol Actions
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenOnboardingModal();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl text-xs font-sans font-semibold bg-purple-500/10 border border-purple-500/30 text-purple-200"
                >
                  <div className="flex items-center gap-2.5">
                    <Wand2 className="w-4 h-4 text-purple-300" />
                    AI Setup Wizard
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-purple-300/50" />
                </button>
              </div>
            </div>

            {/* Bottom User / Auth Section */}
            <div className="pt-4 border-t border-white/10 space-y-2">
              {user ? (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-200">
                    <span className="font-semibold truncate">{user.email}</span>
                  </div>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-red-500/20"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignInGoogle();
                  }}
                  className="w-full py-3 rounded-xl bg-[#9b51e0] hover:bg-[#8b31d0] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-purple-500/30"
                >
                  <UserCheck className="w-4 h-4" /> Google Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
