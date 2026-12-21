import { useState, type FormEvent } from 'react';
import { LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import type { LocalAccount } from '../types/loan';
import { LoanFreeLogo } from './LoanFreeLogo';

interface AccountPanelProps {
  account: LocalAccount | null;
  onUpdateAccount: (account: LocalAccount | null) => void;
  onResetDemoData: () => void;
}

type AuthMode = 'login' | 'register' | 'recover';

export function AccountPanel({
  account,
  onUpdateAccount,
  onResetDemoData,
}: AccountPanelProps) {
  const [mode, setMode] = useState<AuthMode>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'recover') {
      setFeedback(
        `Password recovery preview: in the cloud version, a reset link would be emailed to ${email.trim()}.`
      );
      return;
    }

    if (password.length < 6) {
      setError('Please use a password with at least 6 characters.');
      return;
    }

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    onUpdateAccount({
      name: mode === 'register' ? name.trim() : email.split('@')[0],
      email: email.trim(),
      city: city.trim() || 'India',
      signedIn: true,
      createdAt: new Date().toISOString(),
    });
    setPassword('');
    setFeedback(null);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0B1F3A]">
          Account & Data Privacy
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Preview how LoanFree handles login, registration, recovery, and logout. All records currently stay inside your own browser until cloud sync is connected.
        </p>
      </div>

      {account?.signedIn ? (
        <div className="border border-[#E2E8F0] rounded-xl bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#0B1F3A] text-white p-7 flex flex-col justify-between gap-6">
            <LoanFreeLogo variant="lockup" theme="dark" size="md" />
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#6EE7B7]">Local Preview Session</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Your loans, deposits, and reminders are stored strictly in this browser with zero bank passwords required.
              </p>
            </div>
          </div>

          <div className="md:col-span-7 p-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-[#0D7A5F] font-medium mb-1">Active Profile</p>
              <h2 className="text-xl font-bold text-[#0B1F3A]">{account.name}</h2>
              <p className="text-sm text-[#475569] mt-0.5">{account.email}</p>
              <p className="text-xs text-[#64748B] mt-1">{account.city}</p>
            </div>
            <div className="pt-5 border-t border-[#E2E8F0] flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onUpdateAccount(null)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0B1F3A] border border-[#CBD5E1] hover:border-[#0B1F3A] rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
              <button
                type="button"
                onClick={onResetDemoData}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#475569] border border-[#E2E8F0] hover:bg-[#F6F8FA] rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Restore Sample Loans
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-[#E2E8F0] rounded-xl bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Brand Identity Panel */}
          <div className="lg:col-span-5 bg-[#0B1F3A] text-white p-7 md:p-8 flex flex-col justify-between gap-8">
            <LoanFreeLogo variant="lockup" theme="dark" size="lg" />
            <div className="space-y-4">
              <h2 className="text-lg font-semibold leading-snug">
                Calm, private repayment planning built for Indian borrowers.
              </h2>
              <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                  <span>Never asks for bank passwords, PINs, or OTPs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                  <span>Browser-local storage today; encrypted cloud sync planned for Phase 4.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Auth Form */}
          <div className="lg:col-span-7 p-7 md:p-8">
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg mb-6 w-fit">
              {([
                { id: 'register', label: 'Register' },
                { id: 'login', label: 'Sign In' },
                { id: 'recover', label: 'Recover' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setError(null);
                    setFeedback(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    mode === tab.id
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0B1F3A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <div role="alert" className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-2.5 text-sm text-[#991B1B]">
                  {error}
                </div>
              )}
              {feedback && (
                <div className="rounded-lg border border-[#0D7A5F]/30 bg-[#F2F9F6] px-4 py-2.5 text-sm text-[#095340]">
                  {feedback}
                </div>
              )}

              {mode === 'register' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="acc-name" className="block text-xs font-medium text-[#334155] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="acc-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Manish Prasad"
                      className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="acc-city" className="block text-xs font-medium text-[#334155] mb-1.5">
                      City
                    </label>
                    <input
                      id="acc-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="acc-email" className="block text-xs font-medium text-[#334155] mb-1.5">
                  Email Address
                </label>
                <input
                  id="acc-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                />
              </div>

              {mode !== 'recover' && (
                <div>
                  <label htmlFor="acc-password" className="block text-xs font-medium text-[#334155] mb-1.5">
                    Password
                  </label>
                  <input
                    id="acc-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg transition-colors cursor-pointer"
              >
                {mode === 'register'
                  ? 'Create Local Profile'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Send Reset Preview'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Honest Future Integrations Summary */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white p-6">
        <h3 className="text-sm font-semibold text-[#0B1F3A] mb-3">
          Planned Future Integrations (Phase 4 & Phase 6)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#475569]">
          <p>
            <strong className="text-[#0B1F3A]">Bank Linking (Account Aggregator):</strong> Read-only
            EMI transaction detection through RBI-regulated Account Aggregator partners with explicit
            user consent. Never stores bank passwords.
          </p>
          <p>
            <strong className="text-[#0B1F3A]">UPI Integration:</strong> Optional savings transfers
            and quick EMI reminders in a later regulated commercial release.
          </p>
        </div>
      </div>
    </div>
  );
}
