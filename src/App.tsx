import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  Calculator,
  CheckCircle2,
  Compass,
  Globe,
  Landmark,
  ReceiptText,
} from 'lucide-react';
import { AppHeader } from './components/AppHeader';
import { BottomNav, NAV_TABS, type ShellTab } from './components/BottomNav';
import { Header } from './components/Header';
import { LandingWebsite } from './components/LandingWebsite';
import { FounderRoadmapView } from './components/FounderRoadmapView';
import { LoanSetupPanel } from './components/LoanSetupPanel';
import { EmiTrackerPanel } from './components/EmiTrackerPanel';
import { WhatIfPanel } from './components/WhatIfPanel';
import { ChallengePanel } from './components/ChallengePanel';
import { RemindersPanel } from './components/RemindersPanel';
import { AccountPanel } from './components/AccountPanel';
import { AnimatedNumber } from './components/AnimatedNumber';
import { ProgressRing } from './components/ProgressRing';
import { CelebrationBurst } from './components/CelebrationBurst';
import { ToastNotice, type ToastItem } from './components/ToastNotice';
import {
  SEED_CHALLENGE,
  SEED_LOANS,
  SEED_PAYMENTS,
  SEED_REMINDERS,
} from './data/seedData';
import type {
  AppSection,
  EmiPayment,
  InquiryRecord,
  LoanRecord,
  LocalAccount,
  ReminderSetting,
  SavingsDeposit,
  ThirteenthEmiState,
  TopView,
} from './types/loan';
import {
  calculatePortfolioSummary,
  formatDisplayDate,
  formatINR,
  getLoanPaymentStats,
  getNextEmiInfo,
} from './utils/loanMath';
import { calculate13thEmiPlanner, formatINRPrecise } from './utils/thirteenthEmiMath';
import {
  getMilestoneFeedback,
  getNewlyReachedMilestone,
  getSlideDirection,
  type SlideDirection,
} from './utils/animationHelpers';

const STORAGE_KEY = 'loanfree_state_v2';

type LoanSubTab = 'setup' | 'tracker' | 'whatif' | 'reminders';

const LOAN_SUB_TABS: { id: LoanSubTab; label: string; icon: typeof Landmark }[] = [
  { id: 'setup', label: 'Loan Setup', icon: Landmark },
  { id: 'tracker', label: 'EMI Tracker', icon: ReceiptText },
  { id: 'whatif', label: 'What-If Calc', icon: Calculator },
  { id: 'reminders', label: 'Reminders', icon: Bell },
];

interface PersistedState {
  loans: LoanRecord[];
  payments: EmiPayment[];
  reminders: ReminderSetting[];
  challenge: ThirteenthEmiState;
  account: LocalAccount | null;
  inquiries: InquiryRecord[];
  task1Done: boolean;
  task1Notes: string;
}

function normalizeChallenge(raw?: Partial<ThirteenthEmiState>): ThirteenthEmiState {
  if (!raw || !raw.loanId) return SEED_CHALLENGE;
  return {
    loanId: raw.loanId,
    year: typeof raw.year === 'number' ? raw.year : SEED_CHALLENGE.year,
    completedMonths: Array.isArray(raw.completedMonths) ? raw.completedMonths : [],
    targetDate:
      typeof raw.targetDate === 'string' && raw.targetDate
        ? raw.targetDate
        : SEED_CHALLENGE.targetDate,
    planMode: raw.planMode === 'daily' || raw.planMode === 'custom' ? raw.planMode : 'monthly',
    plannedMonthlyAmount:
      typeof raw.plannedMonthlyAmount === 'number'
        ? raw.plannedMonthlyAmount
        : SEED_CHALLENGE.plannedMonthlyAmount,
    plannedDailyAmount:
      typeof raw.plannedDailyAmount === 'number'
        ? raw.plannedDailyAmount
        : SEED_CHALLENGE.plannedDailyAmount,
    customAmount:
      typeof raw.customAmount === 'number' ? raw.customAmount : SEED_CHALLENGE.customAmount,
    customFrequency:
      raw.customFrequency === 'biweekly' || raw.customFrequency === 'monthly'
        ? raw.customFrequency
        : 'weekly',
    deposits: Array.isArray(raw.deposits) ? raw.deposits : SEED_CHALLENGE.deposits,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        loans: SEED_LOANS,
        payments: SEED_PAYMENTS,
        reminders: SEED_REMINDERS,
        challenge: SEED_CHALLENGE,
        account: null,
        inquiries: [],
        task1Done: false,
        task1Notes: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      loans: Array.isArray(parsed.loans) ? parsed.loans : SEED_LOANS,
      payments: Array.isArray(parsed.payments) ? parsed.payments : SEED_PAYMENTS,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : SEED_REMINDERS,
      challenge: normalizeChallenge(parsed.challenge),
      account: parsed.account ?? null,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      task1Done: Boolean(parsed.task1Done),
      task1Notes: typeof parsed.task1Notes === 'string' ? parsed.task1Notes : '',
    };
  } catch {
    return {
      loans: SEED_LOANS,
      payments: SEED_PAYMENTS,
      reminders: SEED_REMINDERS,
      challenge: SEED_CHALLENGE,
      account: null,
      inquiries: [],
      task1Done: false,
      task1Notes: '',
    };
  }
}

function getNowLocalIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function directionToClass(dir: SlideDirection): string {
  if (dir === 'right') return 'lf-view-enter-right';
  if (dir === 'left') return 'lf-view-enter-left';
  return 'lf-view-enter-fade';
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [showSiteMode, setShowSiteMode] = useState<TopView>('app');
  const [activeTab, setActiveTab] = useState<ShellTab>('home');
  const [tabDirection, setTabDirection] = useState<SlideDirection>('none');
  const [loanSubTab, setLoanSubTab] = useState<LoanSubTab>('setup');
  const [loanSubDirection, setLoanSubDirection] = useState<SlideDirection>('none');
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const toastIdRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const showToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      toastIdRef.current += 1;
      setToast({ id: toastIdRef.current, message, tone });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const summary = calculatePortfolioSummary(state.loans, state.payments);
  const totalRepaid = Math.max(0, summary.totalOriginalPrincipal - summary.totalOutstanding);
  const freePct =
    summary.totalOriginalPrincipal > 0
      ? Math.min(100, Math.round((totalRepaid / summary.totalOriginalPrincipal) * 100))
      : 0;

  // Identify exact soonest loan for one-tap "Mark paid" on Home
  let soonestLoan: LoanRecord | null = null;
  let soonestDueMs = Infinity;
  for (const loan of state.loans) {
    const stats = getLoanPaymentStats(loan, state.payments);
    if (stats.remainingPrincipal <= 0) continue;
    const next = getNextEmiInfo(loan, stats.totalEmisPaid);
    if (next.dueDate.getTime() < soonestDueMs) {
      soonestDueMs = next.dueDate.getTime();
      soonestLoan = loan;
    }
  }

  const challengeLoan =
    state.loans.find((l) => l.id === state.challenge.loanId) ?? state.loans[0];
  const challengePlan = challengeLoan
    ? calculate13thEmiPlanner({
        loan: challengeLoan,
        remainingPrincipal: getLoanPaymentStats(challengeLoan, state.payments).remainingPrincipal,
        state: state.challenge,
      })
    : null;

  const userEmail = state.account?.email?.trim()
    ? state.account.email
    : 'Guest · Local mode';

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleSelectTab = (tab: ShellTab) => {
    const fromIdx = NAV_TABS.findIndex((t) => t.id === activeTab);
    const toIdx = NAV_TABS.findIndex((t) => t.id === tab);
    setTabDirection(getSlideDirection(fromIdx, toIdx));
    setActiveTab(tab);
    scrollTop();
  };

  const handleSelectLoanSubTab = (sub: LoanSubTab) => {
    const fromIdx = LOAN_SUB_TABS.findIndex((t) => t.id === loanSubTab);
    const toIdx = LOAN_SUB_TABS.findIndex((t) => t.id === sub);
    setLoanSubDirection(getSlideDirection(fromIdx, toIdx));
    setLoanSubTab(sub);
  };

  const handleOpenLoansSection = (sub: LoanSubTab) => {
    setLoanSubDirection('none');
    setLoanSubTab(sub);
    if (activeTab !== 'loans') {
      const fromIdx = NAV_TABS.findIndex((t) => t.id === activeTab);
      const toIdx = NAV_TABS.findIndex((t) => t.id === 'loans');
      setTabDirection(getSlideDirection(fromIdx, toIdx));
      setActiveTab('loans');
    }
    setShowSiteMode('app');
    scrollTop();
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, account: null }));
    setShowSiteMode('app');
    const fromIdx = NAV_TABS.findIndex((t) => t.id === activeTab);
    setTabDirection(getSlideDirection(fromIdx, 3));
    setActiveTab('profile');
    showToast('Signed out of local profile.', 'success');
    scrollTop();
  };

  const handleNavigateSiteMode = (view: TopView, sectionId?: string) => {
    setShowSiteMode(view);
    if (view === 'website' && sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          scrollTop();
        }
      }, 40);
    } else {
      scrollTop();
    }
  };

  const handleOpenAppFromWebsite = (section: AppSection = 'dashboard') => {
    setShowSiteMode('app');
    setTabDirection('none');
    if (section === 'challenge') {
      setActiveTab('rewards');
    } else if (section === 'account') {
      setActiveTab('profile');
    } else if (section === 'loans') {
      setActiveTab('loans');
      setLoanSubTab('setup');
    } else if (section === 'tracker') {
      setActiveTab('loans');
      setLoanSubTab('tracker');
    } else if (section === 'whatif') {
      setActiveTab('loans');
      setLoanSubTab('whatif');
    } else if (section === 'reminders') {
      setActiveTab('loans');
      setLoanSubTab('reminders');
    } else {
      setActiveTab('home');
    }
    scrollTop();
  };

  const handleAddLoan = (loan: LoanRecord) => {
    setState((prev) => ({
      ...prev,
      loans: [...prev.loans, loan],
      reminders: [
        ...prev.reminders,
        {
          id: `rem-${Date.now()}`,
          loanId: loan.id,
          daysBefore: 3,
          enabled: true,
          customLabel: `Keep ${loan.name} EMI balance ready`,
          dismissedForDate: null,
        },
      ],
    }));
    showToast(`Added "${loan.name}" to your loans.`, 'success');
  };

  const handleDeleteLoan = (loanId: string) => {
    const removed = state.loans.find((l) => l.id === loanId);
    setState((prev) => {
      const remainingLoans = prev.loans.filter((l) => l.id !== loanId);
      const nextChallengeLoan =
        prev.challenge.loanId === loanId
          ? remainingLoans[0]?.id ?? ''
          : prev.challenge.loanId;
      return {
        ...prev,
        loans: remainingLoans,
        payments: prev.payments.filter((p) => p.loanId !== loanId),
        reminders: prev.reminders.filter((r) => r.loanId !== loanId),
        challenge: {
          ...prev.challenge,
          loanId: nextChallengeLoan,
          deposits: prev.challenge.deposits.filter((d) => d.loanId !== loanId),
        },
      };
    });
    if (removed) {
      showToast(`Removed "${removed.name}".`, 'success');
    }
  };

  const handleAddPayment = (payment: EmiPayment) => {
    setState((prev) => ({
      ...prev,
      payments: [payment, ...prev.payments],
    }));
    showToast(`Payment of ${formatINR(payment.amount)} logged.`, 'success');
  };

  const handleQuickMarkPaid = () => {
    if (!soonestLoan) return;
    const payment: EmiPayment = {
      id: `pay-${Date.now()}`,
      loanId: soonestLoan.id,
      amount: Math.round(soonestLoan.emiAmount),
      paidAt: getNowLocalIso(),
      mode: 'UPI',
      type: 'Regular EMI',
      note: 'Marked paid from Home dashboard',
    };
    setState((prev) => ({
      ...prev,
      payments: [payment, ...prev.payments],
    }));
    setCelebrateKey((k) => k + 1);
    showToast(
      `Nice! ${soonestLoan.name} EMI (${formatINR(soonestLoan.emiAmount)}) marked paid.`,
      'milestone'
    );
  };

  const handleDeletePayment = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== paymentId),
    }));
    showToast('Payment entry removed.', 'success');
  };

  const handleToggleReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleAddReminder = (reminder: ReminderSetting) => {
    setState((prev) => ({
      ...prev,
      reminders: [reminder, ...prev.reminders],
    }));
    showToast('EMI reminder saved.', 'success');
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
    showToast('Reminder removed.', 'success');
  };

  const handleChangeChallengeLoan = (loanId: string) => {
    setState((prev) => ({
      ...prev,
      challenge: {
        ...prev.challenge,
        loanId,
      },
    }));
  };

  const handleUpdateChallenge = (patch: Partial<ThirteenthEmiState>) => {
    setState((prev) => ({
      ...prev,
      challenge: {
        ...prev.challenge,
        ...patch,
      },
    }));
  };

  const handleAddDeposit = (deposit: SavingsDeposit) => {
    const loan = state.loans.find((l) => l.id === deposit.loanId);
    const prevPct =
      loan && challengePlan && loan.id === challengeLoan?.id
        ? challengePlan.progressPct
        : 0;

    setState((prev) => {
      if (prev.challenge.deposits.some((d) => d.id === deposit.id)) {
        return prev;
      }
      return {
        ...prev,
        challenge: {
          ...prev.challenge,
          deposits: [deposit, ...prev.challenge.deposits],
        },
      };
    });

    if (loan) {
      const nextDeposits = state.challenge.deposits.some((d) => d.id === deposit.id)
        ? state.challenge.deposits
        : [deposit, ...state.challenge.deposits];
      const nextPlan = calculate13thEmiPlanner({
        loan,
        remainingPrincipal: getLoanPaymentStats(loan, state.payments).remainingPrincipal,
        state: { ...state.challenge, deposits: nextDeposits },
      });
      const crossed = getNewlyReachedMilestone(prevPct, nextPlan.progressPct);
      if (crossed !== null) {
        showToast(getMilestoneFeedback(crossed), 'milestone');
        return;
      }
    }

    showToast(`Saved ${formatINRPrecise(deposit.amount)} to your 13th EMI fund.`, 'success');
  };

  const handleDeleteDeposit = (depositId: string) => {
    setState((prev) => ({
      ...prev,
      challenge: {
        ...prev.challenge,
        deposits: prev.challenge.deposits.filter((d) => d.id !== depositId),
      },
    }));
    showToast('Savings deposit removed.', 'success');
  };

  const handleUpdateAccount = (account: LocalAccount | null) => {
    setState((prev) => ({ ...prev, account }));
    if (account) {
      showToast(`Welcome, ${account.name}!`, 'success');
    }
  };

  const handleSaveInquiry = (inquiry: InquiryRecord) => {
    setState((prev) => ({
      ...prev,
      inquiries: [inquiry, ...prev.inquiries],
    }));
  };

  const handleResetDemoData = () => {
    setState((prev) => ({
      ...prev,
      loans: SEED_LOANS,
      payments: SEED_PAYMENTS,
      reminders: SEED_REMINDERS,
      challenge: SEED_CHALLENGE,
    }));
    showToast('Demo loans and payment history restored.', 'success');
  };

  // Preserve full access to existing Marketing Website and Founder Roadmap via Profile links
  if (showSiteMode !== 'app') {
    return (
      <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
        <Header activeView={showSiteMode} onNavigateView={handleNavigateSiteMode} />
        <div className="flex-1 lf-view-enter-fade">
          {showSiteMode === 'website' && (
            <LandingWebsite
              totalOutstanding={summary.totalOutstanding}
              dailySavingsGoal={summary.dailySavingsGoal}
              debtFreeLabel={summary.estimatedDebtFreeLabel}
              activeLoanCount={summary.activeLoanCount}
              onOpenApp={handleOpenAppFromWebsite}
              onOpenRoadmap={() => handleNavigateSiteMode('roadmap')}
              onSaveInquiry={handleSaveInquiry}
            />
          )}
          {showSiteMode === 'roadmap' && (
            <FounderRoadmapView
              task1Done={state.task1Done}
              task1Notes={state.task1Notes}
              onToggleTask1={() =>
                setState((prev) => ({ ...prev, task1Done: !prev.task1Done }))
              }
              onSaveTask1Notes={(notes) =>
                setState((prev) => ({ ...prev, task1Notes: notes }))
              }
              onOpenApp={() => handleOpenAppFromWebsite('dashboard')}
            />
          )}
        </div>
      </div>
    );
  }

  // Due-state color strictly follows LoanFree rules: red ONLY for overdue, amber for <= 3 days
  const hasNextEmi = Boolean(summary.nextEmiLoanName && summary.nextEmiDueDate);
  const isNextOverdue = hasNextEmi && summary.nextEmiDaysRemaining < 0;
  const isNextDueSoon =
    hasNextEmi && !isNextOverdue && summary.nextEmiDaysRemaining <= 3;

  const nextEmiBorderColor = isNextOverdue
    ? 'var(--lf-red)'
    : isNextDueSoon
    ? 'var(--lf-amber)'
    : 'var(--lf-border)';

  const nextEmiBgColor = isNextOverdue
    ? 'var(--lf-red-bg)'
    : isNextDueSoon
    ? 'var(--lf-amber-bg)'
    : 'var(--lf-surface)';

  const nextEmiLabelColor = isNextOverdue
    ? 'var(--lf-red-text)'
    : isNextDueSoon
    ? 'var(--lf-amber-text)'
    : 'var(--lf-text-muted)';

  const viewAnimClass = directionToClass(tabDirection);
  const loanSubAnimClass = directionToClass(loanSubDirection);

  return (
    <div className="lf-shell">
      <AppHeader
        userEmail={userEmail}
        onLogoClick={() => handleSelectTab('home')}
        onLogout={handleLogout}
      />

      <div className="lf-body">
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

        <main className="lf-main" aria-label="LoanFree dashboard content">
          {activeTab === 'home' && (
            <div key="tab-home" className={`space-y-5 ${viewAnimClass}`}>
              <div className="space-y-1 lf-stagger-item" style={{ '--lf-delay': '0ms' } as CSSProperties}>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--lf-text)]">
                  {state.account?.name
                    ? `Hi ${state.account.name.split(' ')[0]}, you are ${freePct}% free`
                    : `You are ${freePct}% free`}
                </h1>
                <p className="text-sm text-[var(--lf-text-muted)]">
                  {summary.activeLoanCount > 0
                    ? `Tracking ${summary.activeLoanCount} active ${
                        summary.activeLoanCount === 1 ? 'loan' : 'loans'
                      }. Estimated loan-free by ${summary.estimatedDebtFreeLabel}.`
                    : 'Add your first loan to start planning your calm path to zero debt.'}
                </p>
              </div>

              {/* Next EMI card with state colors, one-tap Mark paid, and CelebrationBurst */}
              <section
                className="lf-card relative space-y-4 lf-stagger-item"
                style={
                  {
                    backgroundColor: nextEmiBgColor,
                    borderColor: nextEmiBorderColor,
                    '--lf-delay': '40ms',
                  } as CSSProperties
                }
              >
                <CelebrationBurst triggerKey={celebrateKey} />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <p
                      className="text-xs font-semibold uppercase tracking-wide"
                      style={{ color: nextEmiLabelColor }}
                    >
                      {hasNextEmi
                        ? isNextOverdue
                          ? `Overdue by ${Math.abs(summary.nextEmiDaysRemaining)} days`
                          : summary.nextEmiDaysRemaining === 0
                          ? 'Next EMI due today'
                          : `Next EMI · ${summary.nextEmiDaysRemaining} days left`
                        : 'Next EMI'}
                    </p>
                    <p className="text-3xl sm:text-4xl font-bold text-[var(--lf-text)]">
                      <AnimatedNumber value={summary.nextEmiAmount} format="inr" />
                    </p>
                    <p className="text-sm text-[var(--lf-text-muted)]">
                      {hasNextEmi && summary.nextEmiDueDate
                        ? `${summary.nextEmiLoanName} · Due ${formatDisplayDate(
                            summary.nextEmiDueDate.toISOString()
                          )}`
                        : 'No upcoming EMI pending'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {hasNextEmi && soonestLoan ? (
                      <button
                        type="button"
                        onClick={handleQuickMarkPaid}
                        className="lf-btn-primary"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Mark paid
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenLoansSection('setup')}
                        className="lf-btn-primary"
                      >
                        Add a loan
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleOpenLoansSection('tracker')}
                      className="lf-btn-secondary"
                    >
                      History
                    </button>
                  </div>
                </div>
              </section>

              {/* Calm Daily Savings Strip */}
              <section
                className="rounded-[14px] border border-[var(--lf-border)] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 lf-stagger-item"
                style={
                  {
                    backgroundColor: 'var(--lf-primary-soft)',
                    '--lf-delay': '85ms',
                  } as CSSProperties
                }
              >
                <p className="text-sm font-medium text-[var(--lf-text)]">
                  Save{' '}
                  <strong className="font-bold text-[var(--lf-primary)]">
                    <AnimatedNumber value={summary.dailySavingsGoal} format="inr" />
                  </strong>{' '}
                  today to be ready for your next EMI
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenLoansSection('setup')}
                  className="self-start sm:self-auto text-sm font-semibold text-[var(--lf-primary)] hover:underline cursor-pointer min-h-[44px] inline-flex items-center -mb-1 sm:my-0 whitespace-nowrap lf-pressable"
                >
                  Manage loans
                </button>
              </section>

              {/* Progress Ring + Key Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <section
                  className="lf-card lg:col-span-5 flex flex-col items-center justify-center text-center gap-3 lf-stagger-item"
                  style={{ '--lf-delay': '125ms' } as CSSProperties}
                >
                  <ProgressRing
                    percent={freePct}
                    loanFreeLabel={summary.estimatedDebtFreeLabel}
                  />
                  <p className="text-xs text-[var(--lf-text-muted)]">
                    <strong className="text-[var(--lf-text)] font-semibold">
                      <AnimatedNumber value={totalRepaid} format="inr" />
                    </strong>{' '}
                    repaid of{' '}
                    <AnimatedNumber value={summary.totalOriginalPrincipal} format="inr" />
                  </p>
                </section>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    className="lf-card lf-card-interactive space-y-1.5 lf-stagger-item"
                    style={{ '--lf-delay': '160ms' } as CSSProperties}
                  >
                    <p className="text-xs font-medium text-[var(--lf-text-muted)]">
                      Outstanding Balance
                    </p>
                    <p className="text-2xl font-bold text-[var(--lf-text)]">
                      <AnimatedNumber value={summary.totalOutstanding} format="inr" />
                    </p>
                    <p className="text-xs text-[var(--lf-text-muted)] tabular-nums pt-0.5">
                      {summary.activeLoanCount} active{' '}
                      {summary.activeLoanCount === 1 ? 'loan' : 'loans'}
                    </p>
                  </div>

                  <div
                    className="lf-card lf-card-interactive space-y-1.5 lf-stagger-item"
                    style={{ '--lf-delay': '195ms' } as CSSProperties}
                  >
                    <p className="text-xs font-medium text-[var(--lf-text-muted)]">
                      Monthly EMI Total
                    </p>
                    <p className="text-2xl font-bold text-[var(--lf-text)]">
                      <AnimatedNumber value={summary.totalMonthlyEmi} format="inr" />
                    </p>
                    <p className="text-xs text-[var(--lf-text-muted)] tabular-nums pt-0.5">
                      {summary.totalEmisLogged} payments logged
                    </p>
                  </div>

                  {/* Mint-accent 13th EMI progress summary */}
                  <div
                    className="lf-card lf-card-interactive sm:col-span-2 space-y-3 lf-stagger-item"
                    style={{ '--lf-delay': '230ms' } as CSSProperties}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <h2 className="text-base font-semibold text-[var(--lf-text)]">
                          13th EMI Challenge
                        </h2>
                        <p className="text-xs text-[var(--lf-text-muted)]">
                          {challengePlan
                            ? `${formatINRPrecise(challengePlan.totalSaved)} saved of ${formatINR(
                                challengePlan.extraEmiTarget
                              )}`
                            : 'Save steadily for one extra EMI each year.'}
                        </p>
                      </div>
                      <span className="text-xl font-bold text-[var(--lf-primary)]">
                        <AnimatedNumber
                          value={challengePlan ? challengePlan.progressPct : 0}
                          format="percent"
                        />
                      </span>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-[var(--lf-border)] overflow-hidden">
                      <div
                        className="h-full rounded-full lf-progress-fill"
                        style={{
                          width: `${challengePlan ? Math.min(100, challengePlan.progressPct) : 0}%`,
                          backgroundColor: 'var(--lf-accent)',
                        }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <p className="text-xs text-[var(--lf-text-muted)] tabular-nums">
                        {challengePlan
                          ? `${challengePlan.loanImpact.monthsSaved} months & ${formatINR(
                              challengePlan.loanImpact.interestSaved
                            )} potential savings`
                          : 'Pick a loan in Rewards to start'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectTab('rewards')}
                        className="lf-btn-secondary"
                      >
                        <Award className="w-4 h-4 text-[var(--lf-primary)]" aria-hidden="true" />
                        Open Rewards
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'loans' && (
            <div key="tab-loans" className={`space-y-5 ${viewAnimClass}`}>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--lf-text)]">
                  Your Loans
                </h1>
                <p className="text-sm text-[var(--lf-text-muted)]">
                  Manage loans, log EMI payments, explore extra payment savings, and check reminders.
                </p>
              </div>

              {/* 4-section segmented bar */}
              <div
                role="tablist"
                aria-label="Loan tools"
                className="flex gap-2 overflow-x-auto pb-1"
              >
                {LOAN_SUB_TABS.map((item) => {
                  const Icon = item.icon;
                  const active = loanSubTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectLoanSubTab(item.id)}
                      className={active ? 'lf-btn-primary shrink-0' : 'lf-btn-secondary shrink-0'}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Existing working panels rendered on a crisp high-contrast card surface */}
              <div
                key={`loan-sub-${loanSubTab}`}
                className={`rounded-[14px] border border-[var(--lf-border)] bg-white text-[#14202B] shadow-[var(--lf-shadow)] p-4 sm:p-6 ${loanSubAnimClass}`}
              >
                {loanSubTab === 'setup' && (
                  <LoanSetupPanel
                    loans={state.loans}
                    payments={state.payments}
                    onAddLoan={handleAddLoan}
                    onDeleteLoan={handleDeleteLoan}
                  />
                )}
                {loanSubTab === 'tracker' && (
                  <EmiTrackerPanel
                    loans={state.loans}
                    payments={state.payments}
                    onAddPayment={handleAddPayment}
                    onDeletePayment={handleDeletePayment}
                  />
                )}
                {loanSubTab === 'whatif' && (
                  <WhatIfPanel loans={state.loans} payments={state.payments} />
                )}
                {loanSubTab === 'reminders' && (
                  <RemindersPanel
                    loans={state.loans}
                    payments={state.payments}
                    reminders={state.reminders}
                    onToggleReminder={handleToggleReminder}
                    onAddReminder={handleAddReminder}
                    onDeleteReminder={handleDeleteReminder}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'rewards' && (
            <div key="tab-rewards" className={`space-y-5 ${viewAnimClass}`}>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--lf-text)]">
                  Rewards &amp; 13th EMI
                </h1>
                <p className="text-sm text-[var(--lf-text-muted)]">
                  Track your extra EMI savings plan, deposits, milestones, and interest saved.
                </p>
              </div>

              <div className="rounded-[14px] border border-[var(--lf-border)] bg-white text-[#14202B] shadow-[var(--lf-shadow)] p-4 sm:p-6">
                <ChallengePanel
                  loans={state.loans}
                  payments={state.payments}
                  challenge={state.challenge}
                  onChangeLoan={handleChangeChallengeLoan}
                  onUpdateChallenge={handleUpdateChallenge}
                  onAddDeposit={handleAddDeposit}
                  onDeleteDeposit={handleDeleteDeposit}
                />
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div key="tab-profile" className={`space-y-5 ${viewAnimClass}`}>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold tracking-tight text-[var(--lf-text)]">
                  Profile &amp; Account
                </h1>
                <p className="text-sm text-[var(--lf-text-muted)]">
                  Manage your local profile, reset demo data, or visit the LoanFree website and roadmap.
                </p>
              </div>

              <div className="rounded-[14px] border border-[var(--lf-border)] bg-white text-[#14202B] shadow-[var(--lf-shadow)] p-4 sm:p-6">
                <AccountPanel
                  account={state.account}
                  onUpdateAccount={handleUpdateAccount}
                  onResetDemoData={handleResetDemoData}
                />
              </div>

              <section className="lf-card space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-[var(--lf-text)]">
                    More from LoanFree
                  </h2>
                  <p className="text-sm text-[var(--lf-text-muted)]">
                    Open the public startup overview or your beginner-friendly founder roadmap.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigateSiteMode('website')}
                    className="lf-btn-secondary"
                  >
                    <Globe className="w-4 h-4 text-[var(--lf-primary)]" aria-hidden="true" />
                    View Marketing Website
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigateSiteMode('roadmap')}
                    className="lf-btn-secondary"
                  >
                    <Compass className="w-4 h-4 text-[var(--lf-primary)]" aria-hidden="true" />
                    Open Founder Roadmap
                  </button>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
