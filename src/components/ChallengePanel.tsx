import { useState, type FormEvent } from 'react';
import { Award, CheckCircle2, Info, Plus, Trash2, AlertCircle } from 'lucide-react';
import type {
  CustomFrequency,
  EmiPayment,
  LoanRecord,
  SavingsDeposit,
  SavingsPlanMode,
  ThirteenthEmiState,
} from '../types/loan';
import { formatDisplayDate, formatINR, getLoanPaymentStats } from '../utils/loanMath';
import {
  calculate13thEmiPlanner,
  formatINRPrecise,
  getUniqueDepositsForLoan,
  toIsoDate,
} from '../utils/thirteenthEmiMath';
import { getNewlyReachedMilestone } from '../utils/animationHelpers';
import { AnimatedNumber } from './AnimatedNumber';
import { CelebrationBurst } from './CelebrationBurst';

interface ChallengePanelProps {
  loans: LoanRecord[];
  payments: EmiPayment[];
  challenge: ThirteenthEmiState;
  onChangeLoan: (loanId: string) => void;
  onUpdateChallenge: (patch: Partial<ThirteenthEmiState>) => void;
  onAddDeposit: (deposit: SavingsDeposit) => void;
  onDeleteDeposit: (depositId: string) => void;
}

export function ChallengePanel({
  loans,
  payments,
  challenge,
  onChangeLoan,
  onUpdateChallenge,
  onAddDeposit,
  onDeleteDeposit,
}: ChallengePanelProps) {
  const [depositAmount, setDepositAmount] = useState('');
  const [depositDate, setDepositDate] = useState(toIsoDate(new Date()));
  const [depositNote, setDepositNote] = useState('');
  const [depositError, setDepositError] = useState<string | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);

  const activeLoan = loans.find((l) => l.id === challenge.loanId) ?? loans[0];

  if (!activeLoan) {
    return (
      <div className="border border-[#E2E8F0] rounded-xl bg-white p-10 text-center">
        <h1 className="text-xl font-bold text-[#0B1F3A] mb-2">13th EMI Challenge</h1>
        <p className="text-sm text-[#475569]">
          Add a loan in Loan Setup to launch your personalized 13th EMI savings planner.
        </p>
      </div>
    );
  }

  const stats = getLoanPaymentStats(activeLoan, payments);
  const plan = calculate13thEmiPlanner({
    loan: activeLoan,
    remainingPrincipal: stats.remainingPrincipal,
    state: challenge,
  });

  const deposits = getUniqueDepositsForLoan(challenge.deposits, activeLoan.id);

  const handleAddDeposit = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(depositAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setDepositError('Enter a savings amount greater than ₹0.');
      return;
    }
    if (!depositDate) {
      setDepositError('Choose the date you set this amount aside.');
      return;
    }
    setDepositError(null);
    const nextDeposit: SavingsDeposit = {
      id: `dep-${Date.now()}`,
      loanId: activeLoan.id,
      amount: Math.round(amt * 100) / 100,
      savedAt: depositDate,
      note: depositNote.trim() || '13th EMI savings deposit',
    };
    const nextPlan = calculate13thEmiPlanner({
      loan: activeLoan,
      remainingPrincipal: stats.remainingPrincipal,
      state: { ...challenge, deposits: [nextDeposit, ...challenge.deposits] },
    });
    if (getNewlyReachedMilestone(plan.progressPct, nextPlan.progressPct) !== null) {
      setCelebrateKey((k) => k + 1);
    }
    onAddDeposit(nextDeposit);
    setDepositAmount('');
    setDepositNote('');
  };

  return (
    <div className="space-y-7">
      {/* Header Row with Loan Switcher & Target Date */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0B1F3A]">
            13th EMI Challenge
          </h1>
          <p className="text-sm text-[#475569] mt-1 max-w-xl">
            Build one extra EMI fund every year with calm daily or monthly savings. Plan targets update automatically as your loan and deposits change.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-end gap-3 shrink-0">
          <div>
            <label htmlFor="challenge-loan" className="block text-xs font-medium text-[#475569] mb-1">
              Target Loan
            </label>
            <select
              id="challenge-loan"
              value={activeLoan.id}
              onChange={(e) => onChangeLoan(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B1F3A] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            >
              {loans.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="challenge-target-date" className="block text-xs font-medium text-[#475569] mb-1">
              Target Pay Date
            </label>
            <input
              id="challenge-target-date"
              type="date"
              value={challenge.targetDate}
              onChange={(e) => {
                if (e.target.value) {
                  onUpdateChallenge({ targetDate: e.target.value });
                }
              }}
              className="rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0B1F3A] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
          </div>
        </div>
      </div>

      {/* Navy Hero Progress Summary Card */}
      <div className="relative rounded-xl bg-[#0B1F3A] text-white p-6 md:p-7 space-y-5 overflow-hidden">
        <CelebrationBurst triggerKey={celebrateKey} />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#6EE7B7]">
              {activeLoan.name} <span aria-hidden="true">·</span> {activeLoan.lender}
            </p>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              {plan.motivationalMessage}
            </h2>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-slate-300">Progress Toward 13th EMI</p>
            <p className="text-3xl font-bold font-mono tabular-nums text-white" data-testid="challenge-progress-pct">
              <AnimatedNumber value={plan.progressPct} format="percent" durationMs={560} />
            </p>
          </div>
        </div>

        <div className="w-full h-3 bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#10B981] lf-progress-fill rounded-full"
            style={{ width: `${Math.min(100, plan.progressPct)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-2 border-t border-white/15">
          <div>
            <p className="text-xs text-slate-300">Saved So Far</p>
            <p className="text-lg font-bold font-mono tabular-nums text-white mt-0.5" data-testid="challenge-saved">
              <AnimatedNumber value={plan.totalSaved} format="inr-precise" durationMs={520} />
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-300">Remaining to Save</p>
            <p className="text-lg font-bold font-mono tabular-nums text-white mt-0.5">
              <AnimatedNumber value={plan.remainingToSave} format="inr-precise" durationMs={520} />
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-300">Remaining Days</p>
            <p className="text-lg font-bold font-mono tabular-nums text-white mt-0.5">
              <AnimatedNumber value={plan.remainingDays} format="days" durationMs={460} />
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-300">Estimated Ready Date</p>
            <p className="text-lg font-bold text-[#6EE7B7] mt-0.5" data-testid="challenge-ready-date">
              {plan.estimatedPaymentDateLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Complete 10-Point Target Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[#E2E8F0] rounded-xl bg-white p-5">
          <p className="text-xs text-[#64748B] mb-1">Monthly EMI Amount</p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#0B1F3A]">
            {formatINR(plan.monthlyEmi)}
          </p>
          <p className="text-xs text-[#475569] mt-1">12 regular payments / year</p>
        </div>

        <div className="border border-[#E2E8F0] rounded-xl bg-white p-5">
          <p className="text-xs text-[#64748B] mb-1">Extra EMI / Annual Target</p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#0B1F3A]">
            {formatINR(plan.annualSavingsTarget)}
          </p>
          <p className="text-xs text-[#475569] mt-1">Target for 1 extra installment</p>
        </div>

        <div className="border border-[#0D7A5F]/40 rounded-xl bg-[#F4FAF7] p-5">
          <p className="text-xs text-[#2A3F42] mb-1">Monthly Savings Required</p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#0D7A5F]" data-testid="challenge-monthly-req">
            <AnimatedNumber value={plan.monthlySavingsRequired} format="inr-precise" suffix="/mo" durationMs={460} />
          </p>
          <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
            12-mo baseline: {formatINR(plan.baselineMonthlyRequired)}/mo
          </p>
        </div>

        <div className="border border-[#0D7A5F]/40 rounded-xl bg-[#F4FAF7] p-5">
          <p className="text-xs text-[#2A3F42] mb-1">Daily Savings Required</p>
          <p className="text-xl font-bold font-mono tabular-nums text-[#0D7A5F]" data-testid="challenge-daily-req">
            <AnimatedNumber value={plan.dailySavingsRequired} format="inr-precise" suffix="/day" durationMs={460} />
          </p>
          <p className="text-xs text-[#475569] mt-1 font-mono tabular-nums">
            {plan.daysInTargetYear}-day baseline: {formatINRPrecise(plan.baselineDailyRequired)}/day
          </p>
        </div>
      </div>

      {/* Surplus Alert (shown strictly when user has already exceeded target!) */}
      {plan.surplusSaved > 0 && (
        <div className="border border-[#0D7A5F]/40 rounded-xl bg-[#E9F5F1] p-4 flex items-center gap-3 text-sm text-[#095340]">
          <CheckCircle2 className="w-5 h-5 text-[#0D7A5F] shrink-0" />
          <span>
            You have saved a surplus of <strong className="font-mono tabular-nums">{formatINRPrecise(plan.surplusSaved)}</strong> above your extra EMI target. Keep it toward your next loan prepayment or emergency reserve.
          </span>
        </div>
      )}

      {/* Savings Planner Controls + Live Projection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 border border-[#E2E8F0] rounded-xl bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0B1F3A]">Savings Plan Calculator</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Choose a plan style and test whether it meets your target date.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg" role="tablist" aria-label="Savings plan type">
              {([
                { id: 'monthly', label: 'Monthly' },
                { id: 'daily', label: 'Daily' },
                { id: 'custom', label: 'Custom' },
              ] as { id: SavingsPlanMode; label: string }[]).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={challenge.planMode === tab.id}
                  onClick={() => onUpdateChallenge({ planMode: tab.id })}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md lf-pressable cursor-pointer whitespace-nowrap ${
                    challenge.planMode === tab.id
                      ? 'bg-white text-[#0B1F3A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0B1F3A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div key={challenge.planMode} className="lf-view-enter-fade">
          {challenge.planMode === 'monthly' && (
            <div>
              <label htmlFor="plan-monthly-input" className="block text-sm font-medium text-[#0B1F3A] mb-2">
                How much can you save every month for your 13th EMI?
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="plan-monthly-input"
                  type="number"
                  min={0}
                  step={100}
                  value={challenge.plannedMonthlyAmount}
                  onChange={(e) =>
                    onUpdateChallenge({
                      plannedMonthlyAmount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-44 rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                />
                <span className="text-xs text-[#64748B]">₹ per month</span>
              </div>
              <input
                aria-label="Adjust planned monthly savings"
                type="range"
                min={0}
                max={Math.max(15000, activeLoan.emiAmount)}
                step={100}
                value={Math.min(challenge.plannedMonthlyAmount, Math.max(15000, activeLoan.emiAmount))}
                onChange={(e) =>
                  onUpdateChallenge({ plannedMonthlyAmount: Number(e.target.value) })
                }
                className="w-full mt-4 accent-[#0D7A5F] cursor-pointer"
              />
            </div>
          )}

          {challenge.planMode === 'daily' && (
            <div>
              <label htmlFor="plan-daily-input" className="block text-sm font-medium text-[#0B1F3A] mb-2">
                How much can you save every day for your 13th EMI?
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="plan-daily-input"
                  type="number"
                  min={0}
                  step={10}
                  value={challenge.plannedDailyAmount}
                  onChange={(e) =>
                    onUpdateChallenge({
                      plannedDailyAmount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-44 rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                />
                <span className="text-xs text-[#64748B]">₹ per day across {plan.remainingDays} days</span>
              </div>
              <input
                aria-label="Adjust planned daily savings"
                type="range"
                min={0}
                max={Math.max(500, Math.ceil(activeLoan.emiAmount / 60))}
                step={10}
                value={Math.min(challenge.plannedDailyAmount, Math.max(500, Math.ceil(activeLoan.emiAmount / 60)))}
                onChange={(e) =>
                  onUpdateChallenge({ plannedDailyAmount: Number(e.target.value) })
                }
                className="w-full mt-4 accent-[#0D7A5F] cursor-pointer"
              />
            </div>
          )}

          {challenge.planMode === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="plan-custom-amount" className="block text-sm font-medium text-[#0B1F3A] mb-2">
                  Custom Savings Amount (₹)
                </label>
                <input
                  id="plan-custom-amount"
                  type="number"
                  min={0}
                  step={50}
                  value={challenge.customAmount}
                  onChange={(e) =>
                    onUpdateChallenge({
                      customAmount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                />
              </div>
              <div>
                <label htmlFor="plan-custom-freq" className="block text-sm font-medium text-[#0B1F3A] mb-2">
                  Repeat Every
                </label>
                <select
                  id="plan-custom-freq"
                  value={challenge.customFrequency}
                  onChange={(e) =>
                    onUpdateChallenge({ customFrequency: e.target.value as CustomFrequency })
                  }
                  className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0B1F3A] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                >
                  <option value="weekly">Every Week</option>
                  <option value="biweekly">Every 2 Weeks</option>
                  <option value="monthly">Every Month</option>
                </select>
              </div>
            </div>
          )}
          </div>

          {/* Projection Summary Table */}
          <div className="border-t border-[#E2E8F0] pt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#475569]">Already saved deposits</span>
              <span className="font-mono tabular-nums font-medium text-[#0B1F3A]">
                {formatINRPrecise(plan.totalSaved)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#475569]">
                Future planned savings ({formatINRPrecise(plan.plannedPerPeriod)} / {plan.periodUnitLabel})
              </span>
              <span className="font-mono tabular-nums font-medium text-[#0B1F3A]">
                +{formatINR(plan.projectedAdditionalSavings)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <span className="font-semibold text-[#0B1F3A]">Projected total by {formatDisplayDate(challenge.targetDate)}</span>
              <span className="font-mono tabular-nums font-bold text-[#0B1F3A]" data-testid="challenge-projected-total">
                <AnimatedNumber value={plan.projectedTotalByTargetDate} format="inr" durationMs={460} />
              </span>
            </div>
            <div
              className={`rounded-lg p-3.5 flex items-start gap-2.5 text-xs ${
                plan.isPlanSufficient
                  ? 'bg-[#E9F5F1] text-[#095340]'
                  : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
              data-testid="challenge-sufficiency"
            >
              {plan.isPlanSufficient ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0D7A5F]" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
              )}
              <span>
                {plan.isPlanSufficient ? (
                  <>
                    <strong>On track!</strong> Your plan covers the full{' '}
                    <span className="font-mono tabular-nums">{formatINR(plan.extraEmiTarget)}</span>{' '}
                    target with an estimated{' '}
                    <strong className="font-mono tabular-nums">{formatINR(Math.max(0, plan.projectedDelta))}</strong>{' '}
                    surplus available.
                  </>
                ) : (
                  <>
                    <strong>Shortfall of {formatINR(Math.abs(plan.projectedDelta))}.</strong> Increase your{' '}
                    {plan.periodUnitLabel}ly amount or extend your target pay date to reach the full extra EMI.
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Separate Interest Impact Estimate + Milestones */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#E2E8F0] rounded-xl bg-white p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0B1F3A]">
              Estimated loan impact (separate from savings)
            </h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Your savings fund prepares cash safely in your own account. If your lender applies one extra EMI toward principal every year, here is the estimated effect:
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#E2E8F0]">
              <div>
                <p className="text-xs text-[#64748B]">Est. Interest Saved</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0D7A5F]">
                  <AnimatedNumber value={plan.loanImpact.interestSaved} format="inr" durationMs={520} />
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Est. Time Cut</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0B1F3A]">
                  <AnimatedNumber value={plan.loanImpact.monthsSaved} format="integer" suffix=" months" durationMs={460} />
                </p>
              </div>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed pt-3 border-t border-[#E2E8F0] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
              <span>
                <strong>Important:</strong> Paying an extra EMI does not automatically mean your bank will count it as a principal prepayment. Always confirm lender rules, minimum prepayment amounts, and applicable charges first.
              </span>
            </p>
          </div>

          <div className="border border-[#E2E8F0] rounded-xl bg-white p-6">
            <h2 className="text-base font-semibold text-[#0B1F3A] mb-4">Milestones</h2>
            <div className="space-y-3">
              {plan.milestones.map((m) => (
                <div
                  key={`${m.id}-${m.reached ? 'reached' : 'pending'}`}
                  className={`flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-lg border transition-colors ${
                    m.reached
                      ? 'bg-[#F4FAF7] border-[#0D7A5F]/40 text-[#0B1F3A] lf-celebrate'
                      : 'bg-white border-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Award
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                        m.reached ? 'text-[#0D7A5F] scale-110' : 'text-[#CBD5E1]'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-semibold">{m.label}</p>
                      <p className="text-xs opacity-80">{m.description}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-medium">
                    {m.reached ? 'Reached' : `${m.thresholdPct}%`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Savings Deposit Log (No Double Counting) */}
      <div className="border border-[#E2E8F0] rounded-xl bg-white overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0]">
          <h2 className="text-base font-semibold text-[#0B1F3A] mb-1">
            Log a savings deposit
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Each entry is counted once toward your {activeLoan.name} 13th EMI reserve.
          </p>

          {depositError && (
            <div role="alert" className="mb-3 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2 text-xs text-[#991B1B] lf-alert-enter">
              {depositError}
            </div>
          )}

          <form onSubmit={handleAddDeposit} noValidate className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label htmlFor="dep-amount" className="block text-xs font-medium text-[#334155] mb-1">
                Amount Saved (₹)
              </label>
              <input
                id="dep-amount"
                type="number"
                min="1"
                step="any"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="e.g., 1000"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0B1F3A]"
              />
            </div>
            <div>
              <label htmlFor="dep-date" className="block text-xs font-medium text-[#334155] mb-1">
                Date Saved
              </label>
              <input
                id="dep-date"
                type="date"
                value={depositDate}
                onChange={(e) => setDepositDate(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm font-mono tabular-nums text-[#0B1F3A]"
              />
            </div>
            <div>
              <label htmlFor="dep-note" className="block text-xs font-medium text-[#334155] mb-1">
                Note (optional)
              </label>
              <input
                id="dep-note"
                type="text"
                value={depositNote}
                onChange={(e) => setDepositNote(e.target.value)}
                placeholder="e.g., Weekend savings jar"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#0B1F3A]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg lf-pressable cursor-pointer whitespace-nowrap h-[38px]"
            >
              <Plus className="w-4 h-4" />
              Add Deposit
            </button>
          </form>
        </div>

        {deposits.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            No deposits saved for this loan yet. Log your first deposit above to light up your milestones.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="bg-[#F6F8FA] border-b border-[#E2E8F0] text-xs font-semibold text-[#334155]">
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-4">Note</th>
                  <th className="py-3 px-4 text-right">Amount Saved</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {deposits.map((dep) => (
                  <tr key={dep.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3 px-5 font-mono text-xs text-[#334155] whitespace-nowrap">
                      {formatDisplayDate(dep.savedAt)}
                    </td>
                    <td className="py-3 px-4 text-[#475569]">{dep.note}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0D7A5F] whitespace-nowrap">
                      {formatINRPrecise(dep.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteDeposit(dep.id)}
                        aria-label={`Delete savings deposit ${formatINRPrecise(dep.amount)}`}
                        className="p-2 text-[#64748B] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
