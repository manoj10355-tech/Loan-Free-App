import type {
  CustomFrequency,
  LoanRecord,
  SavingsDeposit,
  SavingsPlanMode,
  ThirteenthEmiState,
} from '../types/loan';
import { addMonthsSafe, parseLocalDate, simulateAmortization } from './loanMath';

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

export function formatINRPrecise(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: safe < 1000 && !Number.isInteger(safe) ? 2 : 0,
    maximumFractionDigits: safe < 1000 ? 2 : 0,
  }).format(safe);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultAnnualTargetDate(referenceDate: Date = new Date()): string {
  const nextYear = addMonthsSafe(referenceDate, 12);
  return toIsoDate(nextYear);
}

export function getDaysBetweenMidnight(startDate: Date, endDate: Date): number {
  const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const e = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
}

export interface MilestoneItem {
  id: string;
  label: string;
  thresholdPct: number;
  reached: boolean;
  description: string;
}

export interface ThirteenthEmiPlanResult {
  monthlyEmi: number;
  extraEmiTarget: number;
  annualSavingsTarget: number;
  totalSaved: number;
  remainingToSave: number;
  surplusSaved: number;
  progressPct: number;
  remainingDays: number;
  remainingMonthsExact: number;
  daysInTargetYear: number;
  baselineMonthlyRequired: number;
  baselineDailyRequired: number;
  monthlySavingsRequired: number;
  dailySavingsRequired: number;
  plannedPerPeriod: number;
  periodUnitLabel: string;
  projectedAdditionalSavings: number;
  projectedTotalByTargetDate: number;
  projectedDelta: number; // positive = surplus, negative = shortfall
  isPlanSufficient: boolean;
  estimatedPaymentDate: Date | null;
  estimatedPaymentDateLabel: string;
  motivationalMessage: string;
  milestones: MilestoneItem[];
  loanImpact: {
    interestSaved: number;
    monthsSaved: number;
    acceleratedDebtFreeLabel: string;
  };
}

export function getMotivationalMessage(progressPct: number, isSufficient: boolean): string {
  if (progressPct >= 100) {
    return 'Target reached! Your 13th EMI fund is ready — confirm prepayment terms with your lender before paying.';
  }
  if (progressPct >= 75) {
    return 'Your 13th EMI is almost ready!';
  }
  if (progressPct >= 25) {
    return isSufficient
      ? "You're getting closer to your debt-free goal!"
      : "You're building momentum — a small increase will help you reach the full 13th EMI on time.";
  }
  return 'Save a little today. Pay an extra EMI tomorrow.';
}

export function buildMilestones(totalSaved: number, progressPct: number): MilestoneItem[] {
  return [
    {
      id: 'started',
      label: 'First Step',
      thresholdPct: 1,
      reached: totalSaved > 0,
      description: 'First savings deposit logged',
    },
    {
      id: 'quarter',
      label: '25% Ready',
      thresholdPct: 25,
      reached: progressPct >= 25,
      description: 'Quarter of one extra EMI saved',
    },
    {
      id: 'half',
      label: 'Halfway Free',
      thresholdPct: 50,
      reached: progressPct >= 50,
      description: 'Half of your 13th EMI funded',
    },
    {
      id: 'three-quarter',
      label: '75% Funded',
      thresholdPct: 75,
      reached: progressPct >= 75,
      description: 'Final stretch before full target',
    },
    {
      id: 'complete',
      label: '13th EMI Ready',
      thresholdPct: 100,
      reached: progressPct >= 100,
      description: 'Full extra EMI amount accumulated',
    },
  ];
}

export function getUniqueDepositsForLoan(
  deposits: SavingsDeposit[],
  loanId: string
): SavingsDeposit[] {
  const seen = new Set<string>();
  const unique: SavingsDeposit[] = [];
  for (const dep of deposits) {
    if (dep.loanId !== loanId) continue;
    if (seen.has(dep.id)) continue;
    if (!Number.isFinite(dep.amount) || dep.amount <= 0) continue;
    seen.add(dep.id);
    unique.push(dep);
  }
  return unique.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export function getCustomPeriodsInDays(days: number, freq: CustomFrequency): number {
  if (days <= 0) return 0;
  if (freq === 'weekly') return days / 7;
  if (freq === 'biweekly') return days / 14;
  return days / 30.4375;
}

export function getCustomDailyRate(amount: number, freq: CustomFrequency): number {
  const safe = Math.max(0, amount);
  if (freq === 'weekly') return safe / 7;
  if (freq === 'biweekly') return safe / 14;
  return safe / 30.4375;
}

export function calculate13thEmiPlanner(params: {
  loan: LoanRecord;
  remainingPrincipal: number;
  state: ThirteenthEmiState;
  referenceDate?: Date;
}): ThirteenthEmiPlanResult {
  const { loan, remainingPrincipal, state, referenceDate = new Date() } = params;

  const extraEmiTarget = Math.max(0, loan.emiAmount);
  const targetDateObj = state.targetDate
    ? parseLocalDate(state.targetDate)
    : addMonthsSafe(referenceDate, 12);

  const daysInTargetYear = getDaysInYear(targetDateObj.getFullYear());
  const rawDaysRemaining = getDaysBetweenMidnight(referenceDate, targetDateObj);
  const remainingDays = Math.max(0, rawDaysRemaining);
  const remainingMonthsExact = remainingDays / 30.4375;

  // Never double-count deposits by ID
  const loanDeposits = getUniqueDepositsForLoan(state.deposits, loan.id);
  const totalSaved = Math.round(loanDeposits.reduce((sum, d) => sum + d.amount, 0) * 100) / 100;
  const remainingToSave = Math.max(0, Math.round((extraEmiTarget - totalSaved) * 100) / 100);
  const surplusSaved = Math.max(0, Math.round((totalSaved - extraEmiTarget) * 100) / 100);
  const progressPct =
    extraEmiTarget > 0 ? Math.min(100, Math.round((totalSaved / extraEmiTarget) * 1000) / 10) : 0;

  // Full-year baseline figures
  const baselineMonthlyRequired = extraEmiTarget > 0 ? Math.ceil(extraEmiTarget / 12) : 0;
  const baselineDailyRequired =
    extraEmiTarget > 0 ? Math.round((extraEmiTarget / daysInTargetYear) * 100) / 100 : 0;

  // Dynamic remaining required figures
  const monthlySavingsRequired =
    remainingToSave <= 0
      ? 0
      : remainingMonthsExact >= 1
      ? Math.ceil(remainingToSave / remainingMonthsExact)
      : Math.ceil(remainingToSave);

  const dailySavingsRequired =
    remainingToSave <= 0
      ? 0
      : remainingDays > 0
      ? Math.round((remainingToSave / remainingDays) * 100) / 100
      : Math.ceil(remainingToSave);

  // Compute future projected savings based on active plan mode (never double counting already saved!)
  const planMode: SavingsPlanMode = state.planMode || 'monthly';
  let plannedPerPeriod = 0;
  let periodUnitLabel = 'month';
  let projectedAdditionalSavings = 0;
  let dailySavingRate = 0;

  if (planMode === 'monthly') {
    plannedPerPeriod = Math.max(0, state.plannedMonthlyAmount || 0);
    periodUnitLabel = 'month';
    projectedAdditionalSavings = plannedPerPeriod * remainingMonthsExact;
    dailySavingRate = plannedPerPeriod / 30.4375;
  } else if (planMode === 'daily') {
    plannedPerPeriod = Math.max(0, state.plannedDailyAmount || 0);
    periodUnitLabel = 'day';
    projectedAdditionalSavings = plannedPerPeriod * remainingDays;
    dailySavingRate = plannedPerPeriod;
  } else {
    plannedPerPeriod = Math.max(0, state.customAmount || 0);
    const freq = state.customFrequency || 'weekly';
    periodUnitLabel = freq === 'weekly' ? 'week' : freq === 'biweekly' ? '2 weeks' : 'month';
    projectedAdditionalSavings =
      plannedPerPeriod * getCustomPeriodsInDays(remainingDays, freq);
    dailySavingRate = getCustomDailyRate(plannedPerPeriod, freq);
  }

  projectedAdditionalSavings = Math.round(projectedAdditionalSavings);
  const projectedTotalByTargetDate = Math.round(totalSaved + projectedAdditionalSavings);
  const projectedDelta = Math.round(projectedTotalByTargetDate - extraEmiTarget);
  const isPlanSufficient = projectedTotalByTargetDate >= extraEmiTarget;

  // Estimated completion date
  let estimatedPaymentDate: Date | null = null;
  let estimatedPaymentDateLabel = 'Set a savings plan';
  if (remainingToSave <= 0) {
    estimatedPaymentDate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
    estimatedPaymentDateLabel = 'Ready now';
  } else if (dailySavingRate > 0) {
    const daysNeeded = Math.ceil(remainingToSave / dailySavingRate);
    const finish = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
    finish.setDate(finish.getDate() + daysNeeded);
    estimatedPaymentDate = finish;
    estimatedPaymentDateLabel = finish.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  // Separate loan amortization impact estimate (distinct from savings fund!)
  const baselineSim = simulateAmortization({
    principal: remainingPrincipal,
    annualRatePct: loan.annualRatePct,
    monthlyEmi: loan.emiAmount,
    startDate: referenceDate,
  });
  const acceleratedSim = simulateAmortization({
    principal: remainingPrincipal,
    annualRatePct: loan.annualRatePct,
    monthlyEmi: loan.emiAmount,
    annualExtraEmi: true,
    startDate: referenceDate,
  });

  return {
    monthlyEmi: loan.emiAmount,
    extraEmiTarget,
    annualSavingsTarget: extraEmiTarget,
    totalSaved,
    remainingToSave,
    surplusSaved,
    progressPct,
    remainingDays,
    remainingMonthsExact,
    daysInTargetYear,
    baselineMonthlyRequired,
    baselineDailyRequired,
    monthlySavingsRequired,
    dailySavingsRequired,
    plannedPerPeriod,
    periodUnitLabel,
    projectedAdditionalSavings,
    projectedTotalByTargetDate,
    projectedDelta,
    isPlanSufficient,
    estimatedPaymentDate,
    estimatedPaymentDateLabel,
    motivationalMessage: getMotivationalMessage(progressPct, isPlanSufficient),
    milestones: buildMilestones(totalSaved, progressPct),
    loanImpact: {
      interestSaved: Math.max(0, baselineSim.totalInterest - acceleratedSim.totalInterest),
      monthsSaved: Math.max(0, baselineSim.months - acceleratedSim.months),
      acceleratedDebtFreeLabel: acceleratedSim.debtFreeLabel,
    },
  };
}
