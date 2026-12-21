import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { TopView } from '../types/loan';
import { LoanFreeLogo } from './LoanFreeLogo';

interface HeaderProps {
  activeView: TopView;
  onNavigateView: (view: TopView, sectionId?: string) => void;
}

export function Header({ activeView, onNavigateView }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (view: TopView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigateView(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single brand mark element */}
        <button
          type="button"
          onClick={() => handleLink('website', 'home')}
          aria-label="LoanFree Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F] rounded-md"
        >
          <LoanFreeLogo variant="wordmark" theme="light" size="sm" />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]"
        >
          <button
            type="button"
            onClick={() => handleLink('website', 'about')}
            className={`hover:text-[#0F1D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              activeView === 'website'
                ? 'border-transparent hover:border-[#0D7A5F]'
                : 'border-transparent'
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleLink('website', 'plans')}
            className="hover:text-[#0F1D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#0D7A5F]"
          >
            Plans
          </button>
          <button
            type="button"
            onClick={() => handleLink('website', 'showcase')}
            className="hover:text-[#0F1D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#0D7A5F]"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => handleLink('roadmap')}
            className={`hover:text-[#0F1D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 ${
              activeView === 'roadmap'
                ? 'border-[#0D7A5F] text-[#0F1D21]'
                : 'border-transparent hover:border-[#0D7A5F]'
            }`}
          >
            Roadmap
          </button>
          <button
            type="button"
            onClick={() => handleLink('website', 'contact')}
            className="hover:text-[#0F1D21] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#0D7A5F]"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink(activeView === 'app' ? 'website' : 'app', activeView === 'app' ? 'home' : undefined)}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D7A5F]"
          >
            {activeView === 'app' ? 'Back to Home' : 'Open App'}
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E8F0] text-[#0F1D21] hover:bg-[#F6F8FA] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-5 py-4 flex flex-col gap-1">
          {[
            { label: 'Home', view: 'website' as TopView, section: 'home' },
            { label: 'About', view: 'website' as TopView, section: 'about' },
            { label: 'Plans', view: 'website' as TopView, section: 'plans' },
            { label: 'Showcase', view: 'website' as TopView, section: 'showcase' },
            { label: 'Roadmap', view: 'roadmap' as TopView },
            { label: 'Contact', view: 'website' as TopView, section: 'contact' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.view, item.section)}
              className="w-full text-left py-2.5 px-2 text-sm font-medium text-[#0F1D21] hover:bg-[#F6F8FA] rounded-lg cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleLink('app')}
            className="mt-2 w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg cursor-pointer"
          >
            Open LoanFree App
          </button>
        </div>
      )}
    </header>
  );
}
