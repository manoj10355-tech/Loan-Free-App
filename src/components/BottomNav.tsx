import type { CSSProperties } from 'react';
import { Home, Landmark, Award, User } from 'lucide-react';

export type ShellTab = 'home' | 'loans' | 'rewards' | 'profile';

interface BottomNavProps {
  /** Currently active tab */
  activeTab: ShellTab;
  /** Called when the user picks another tab */
  onSelectTab: (tab: ShellTab) => void;
}

export const NAV_TABS: { id: ShellTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'loans', label: 'Loans', icon: Landmark },
  { id: 'rewards', label: 'Rewards', icon: Award },
  { id: 'profile', label: 'Profile', icon: User },
];

/**
 * Responsive 4-tab navigation with GPU-accelerated sliding active indicator.
 * Renders as a fixed bottom navigation bar on mobile (< 900px)
 * and glides into a left sidebar on wider screens (>= 900px).
 */
export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  const activeIdx = Math.max(
    0,
    NAV_TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav className="lf-nav" aria-label="Main navigation">
      <div
        className="lf-nav-track"
        style={{ '--lf-active-idx': activeIdx } as CSSProperties}
      >
        <span className="lf-nav-indicator" aria-hidden="true" />
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isCurrent ? 'page' : undefined}
              className="lf-nav-btn"
            >
              <Icon className="lf-nav-icon w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
