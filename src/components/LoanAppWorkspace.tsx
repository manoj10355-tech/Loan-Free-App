import {
  LayoutDashboard,
  Landmark,
  ReceiptText,
  Calculator,
  Trophy,
  Bell,
  UserCircle,
  Plus,
  ArrowRight,
} from 'lucide-react';
import type {
  AppSection,
  EmiPayment,
  LoanRecord,
  LocalAccount,
  ReminderSetting,
  SavingsDeposit,
  ThirteenthEmiState,
} from '../types/loan';
import {
  calculatePortfolioSummary,
  formatDisplayDate,
  formatINR,
  getDailySavingsGoal,
  getLoanPaymentStats,
  getNextEmiInfo,
} from '../utils/loanMath';
import { calculate13thEmiPlanner, formatINRPrecise } from '../utils/thirteenthEmiMath';
import { LoanSetupPanel } from './LoanSetupPanel';
import { EmiTrackerPanel } from './EmiTrackerPanel';
import { WhatIfPanel } from './WhatIfPanel';
import { ChallengePanel } from './ChallengePanel';
import { RemindersPanel } from './RemindersPanel';
import { AccountPanel } from './AccountPanel';
import { LoanFreeLogo } from './LoanFreeLogo';

interface LoanAppWorkspaceProps {
  section: AppSection;
  onChangeSection: (section: AppSection) => void;
  loans: LoanRecord[];
  payments: EmiPayment[];
  reminders: ReminderSetting[];
  challenge: ThirteenthEmiState;
  account: LocalAccount | null;
  onAddLoan: (loan: LoanRecord) => void;
  onDeleteLoan: (id: string) => void;
  onAddPayment: (payment: EmiPayment) => void;
  onDeletePayment: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onAddReminder: (reminder: ReminderSetting) => void;
  onDeleteReminder: (id: string) => void;
  onChangeChallengeLoan: (loanId: string) => void;
  onUpdateChallenge: (patch: Partial<ThirteenthEmiState>) => void;
  onAddDeposit: (deposit: SavingsDeposit) => void;
  onDeleteDeposit: (depositId: string) => void;
  onUpdateAccount: (account: LocalAccount | null) => void;
  onResetDemoData: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'loans', label: 'Loan Setup', icon: Landmark },
  { id: 'tracker', label: 'EMI Tracker', icon: ReceiptText },
  { id: 'whatif', label: 'What-If Calc', icon: Calculator },
  { id: 'challenge', label: '13th EMI', icon: Trophy },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'account', label: 'Account', icon: UserCircle },
];

export function LoanAppWorkspace({
  section,
  onChangeSection,
  loans,
  payments,
  reminders,
  challenge,
  account,
  onAddLoan,
  onDeleteLoan,
  onAddPayment,
  onDeletePayment,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
  onChangeChallengeLoan,
  onUpdateChallenge,
  onAddDeposit,
  onDeleteDeposit,
  onUpdateAccount,
  onResetDemoData,
}: LoanAppWorkspaceProps) {
  const summary = calculatePortfolioSummary(loans, payments);
  const challengeLoan = loans.find((l) => l.id === challenge.loanId) ?? loans[0];
  const challengePlan = challengeLoan
    ? calculate13thEmiPlanner({
        loan: challengeLoan,
        remainingPrincipal: getLoanPaymentStats(challengeLoan, payments).remainingPrincipal,
        state: challenge,
      })
    : null;

  return (
    <div className="bg-[#F6F8FA] min-h-[calc(100vh-4rem)]">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar Navigation (Desktop) / Scrollable Tabs (Mobile) */}
          <aside className="w-full lg:w-60 shrink-0">
            <nav
              aria-label="LoanFree workspace navigation"
              className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 lg:bg-white lg:border lg:border-[#E2E8F0] lg:rounded-xl lg:p-3"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeSection(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-[#475569] hover:text-[#0B1F3A] hover:bg-[#EEF2F6] bg-white lg:bg-transparent border border-[#E2E8F0] lg:border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#34D399]' : ''}`} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="hidden lg:block mt-4 p-4 bg-[#0B1F3A] text-white rounded-xl space-y-2.5">
              <LoanFreeLogo variant="wordmark" theme="dark" size="sm" />
              <p className="text-xs text-slate-300 leading-relaxed">
                Your loan. Your plan. Your freedom. Stored safely inside your own browser.
              </p>
            </div>
          </aside>

          {/* Main Workspace Canvas */}
          <main className="flex-1 w-full min-w-0">
            {section === 'dashboard' && (
              <div className="space-y-7">
                {/* Header row */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                      Repayment Dashboard
                    </h1>
                    <p className="text-sm text-[#475569] mt-1">
                      {account?.signedIn
                        ? `Welcome back, ${account.name}. Here is your live loan summary.`
                        : 'Live overview of your active loans, daily savings goal, and debt-free timeline.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onChangeSection('tracker')}
                      className="px-4 py-2 text-sm font-medium text-[#0B1F3A] bg-white border border-[#CBD5E1] hover:border-[#0D7A5F] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      Log EMI
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSection('loans')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      Add Loan
                    </button>
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
                    <p className="text-xs text-[#64748B] mb-1">Outstanding Principal</p>
                    <p className="text-2xl font-bold text-[#0B1F3A] font-mono tabular-nums" data-testid="kpi-outstanding">
                      {formatINR(summary.totalOutstanding)}
                    </p>
                    <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
                      {summary.activeLoanCount} active loans
                    </p>
                  </div>

                  <div className="bg-[#F5FAF8] border border-[#0D7A5F]/40 rounded-xl p-5">
                    <p className="text-xs text-[#2A3F42] mb-1">Daily Savings Goal</p>
                    <p className="text-2xl font-bold text-[#0D7A5F] font-mono tabular-nums" data-testid="kpi-daily-goal">
                      {formatINR(summary.dailySavingsGoal)}/day
                    </p>
                    <p className="text-xs text-[#475569] mt-1">Combined across active EMIs</p>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
                    <p className="text-xs text-[#64748B] mb-1">Next Upcoming EMI</p>
                    <p className="text-2xl font-bold text-[#0B1F3A] font-mono tabular-nums">
                      {formatINR(summary.nextEmiAmount)}
                    </p>
                    <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
                      {summary.nextEmiLoanName
                        ? summary.nextEmiDaysRemaining < 0
                          ? `${Math.abs(summary.nextEmiDaysRemaining)}d overdue`
                          : summary.nextEmiDaysRemaining === 0
                          ? 'Due today'
                          : `Due in ${summary.nextEmiDaysRemaining} days`
                        : 'No pending EMI'}
                    </p>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
                    <p className="text-xs text-[#64748B] mb-1">Estimated Debt-Free</p>
                    <p className="text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {summary.estimatedDebtFreeLabel}
                    </p>
                    <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
                      {summary.totalEmisLogged} payments logged
                    </p>
                  </div>
                </div>

                {/* Live 13th EMI Progress Banner */}
                {challengeLoan && challengePlan && (
                  <div className="rounded-xl bg-[#0B1F3A] text-white p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium text-[#6EE7B7]">
                          13th EMI Savings Planner <span aria-hidden="true">·</span> {challengeLoan.name}
                        </p>
                        <span className="text-xs font-mono tabular-nums text-slate-300">
                          {challengePlan.progressPct}% funded ({formatINRPrecise(challengePlan.totalSaved)} of {formatINR(challengePlan.extraEmiTarget)})
                        </span>
                      </div>
                      <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#10B981] transition-all duration-300 rounded-full"
                          style={{ width: `${challengePlan.progressPct}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-300 font-mono tabular-nums">
                        Save {formatINRPrecise(challengePlan.dailySavingsRequired)}/day or {formatINRPrecise(challengePlan.monthlySavingsRequired)}/mo · {challengePlan.remainingDays} days left
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeSection('challenge')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0B1F3A] bg-white hover:bg-[#F1F5F9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open 13th EMI Planner
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Loan Cards List */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#0B1F3A]">Active loan breakdown</h2>
                    <button
                      type="button"
                      onClick={() => onChangeSection('whatif')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0D7A5F] hover:underline cursor-pointer"
                    >
                      Simulate early payoff
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {loans.length === 0 ? (
                    <div className="p-10 text-center">
                      <p className="text-sm text-[#475569] mb-4">
                        You haven’t added any loans yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => onChangeSection('loans')}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] rounded-lg cursor-pointer"
                      >
                        Add Your First Loan
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E2E8F0]">
                      {loans.map((loan) => {
                        const stats = getLoanPaymentStats(loan, payments);
                        const next = getNextEmiInfo(loan, stats.totalEmisPaid);
                        const daily = getDailySavingsGoal(loan.emiAmount, next.daysRemaining);
                        return (
                          <div key={loan.id} className="p-6 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div>
                                <p className="text-base font-semibold text-[#0B1F3A]">{loan.name}</p>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                  {loan.lender} <span aria-hidden="true">·</span> {loan.category}{' '}
                                  <span aria-hidden="true">·</span> {loan.annualRatePct}% p.a.
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-base font-bold font-mono tabular-nums text-[#0B1F3A]">
                                  {formatINR(stats.remainingPrincipal)}
                                </p>
                                <p className="text-xs text-[#64748B]">remaining principal</p>
                              </div>
                            </div>

                            <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#0D7A5F] transition-all duration-300"
                                style={{ width: `${stats.progressPct}%` }}
                              />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
                              <span className="font-mono tabular-nums">
                                {stats.progressPct}% repaid · {stats.totalEmisPaid} EMIs paid
                              </span>
                              <span className="font-mono tabular-nums">
                                Next EMI {formatINR(loan.emiAmount)} on {formatDisplayDate(next.dueDateIso)} ·{' '}
                                {next.daysRemaining <= 0
                                  ? 'Due now'
                                  : `Save ${formatINR(daily)}/day`}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {section === 'loans' && (
              <LoanSetupPanel
                loans={loans}
                payments={payments}
                onAddLoan={onAddLoan}
                onDeleteLoan={onDeleteLoan}
              />
            )}

            {section === 'tracker' && (
              <EmiTrackerPanel
                loans={loans}
                payments={payments}
                onAddPayment={onAddPayment}
                onDeletePayment={onDeletePayment}
              />
            )}

            {section === 'whatif' && (
              <WhatIfPanel loans={loans} payments={payments} />
            )}

            {section === 'challenge' && (
              <ChallengePanel
                loans={loans}
                payments={payments}
                challenge={challenge}
                onChangeLoan={onChangeChallengeLoan}
                onUpdateChallenge={onUpdateChallenge}
                onAddDeposit={onAddDeposit}
                onDeleteDeposit={onDeleteDeposit}
              />
            )}

            {section === 'reminders' && (
              <RemindersPanel
                loans={loans}
                payments={payments}
                reminders={reminders}
                onToggleReminder={onToggleReminder}
                onAddReminder={onAddReminder}
                onDeleteReminder={onDeleteReminder}
              />
            )}

            {section === 'account' && (
              <AccountPanel
                account={account}
                onUpdateAccount={onUpdateAccount}
                onResetDemoData={onResetDemoData}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
