import { LogOut } from 'lucide-react';

interface AppHeaderProps {
  /** Email of the logged-in user (or guest label when using local demo mode) */
  userEmail: string;
  /** Called when the user clicks the LoanFree logo to go Home */
  onLogoClick: () => void;
  /** Called when the user clicks Log out */
  onLogout: () => void;
}

/**
 * Calm top header for the LoanFree 4-view app.
 * Shows the /loanfree-icon.svg logo, the user's email, and a 44px-tall Log out button.
 */
export function AppHeader({ userEmail, onLogoClick, onLogout }: AppHeaderProps) {
  return (
    <header className="lf-header">
      <div className="lf-header-inner">
        <button
          type="button"
          onClick={onLogoClick}
          className="lf-header-brand lf-pressable"
          aria-label="LoanFree Home"
        >
          <img
            src="/loanfree-icon.svg"
            alt=""
            className="lf-header-logo"
            width={32}
            height={32}
          />
          <span>LoanFree</span>
        </button>

        <div className="lf-header-right">
          <span className="lf-header-email hidden sm:inline" title={userEmail}>
            {userEmail}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="lf-header-logout lf-pressable"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
