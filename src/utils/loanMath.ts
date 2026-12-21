import type { EmiPayment, LoanCategory, LoanRecord } from '../types/loan';

export const LOAN_CATEGORIES: LoanCategory[] = [
  'Home Loan',
  'Vehicle Loan',
  'Personal Loan',
  'Education Loan',
  'Bank Loan',
  'Credit Card EMI',
];

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

export function formatDisplayDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDisplayDateTime(isoStr: string): string {
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return isoStr;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateMonthlyEmi(
  principal: number,
  annualRatePct: number,
  tenureMonths: number
): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  const monthlyRate = annualRatePct / 12 / 100;
  if (monthlyRate <= 0) {
    return Math.round(principal / tenureMonths);
  }
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

export function addMonthsSafe(base: Date, monthsToAdd: number): Date {
  const result = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const targetDay = base.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + monthsToAdd);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(targetDay, lastDay));
  return result;
}

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function getLoanPaymentStats(loan: LoanRecord, payments: EmiPayment[]) {
  const loanPayments = payments.filter((p) => p.loanId === loan.id);
  const regularLogged = loanPayments.filter((p) => p.type === 'Regular EMI').length;
  const extraPaidTotal = loanPayments
    .filter((p) => p.type !== 'Regular EMI')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalLoggedAmount = loanPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalEmisPaid = loan.initialPaidEmis + regularLogged;

  // Walk reducing-balance amortization to determine accurate remaining principal
  const monthlyRate = loan.annualRatePct / 12 / 100;
  let balance = loan.principal;
  let totalInterestPaidSoFar = 0;

  for (let i = 0; i < totalEmisPaid && balance > 0; i++) {
    const interest = balance * monthlyRate;
    const principalPart = Math.min(balance, Math.max(0, loan.emiAmount - interest));
    totalInterestPaidSoFar += interest;
    balance = Math.max(0, balance - principalPart);
  }

  balance = Math.max(0, balance - extraPaidTotal);
  const principalRepaid = Math.max(0, loan.principal - balance);
  const progressPct =
    loan.principal > 0 ? Math.min(100, Math.round((principalRepaid / loan.principal) * 100)) : 0;

  return {
    regularLogged,
    totalEmisPaid,
    extraPaidTotal,
    totalLoggedAmount,
    remainingPrincipal: Math.round(balance),
    principalRepaid: Math.round(principalRepaid),
    totalInterestPaidSoFar: Math.round(totalInterestPaidSoFar),
    progressPct,
  };
}

export function getNextEmiInfo(
  loan: LoanRecord,
  totalEmisPaid: number,
  referenceDate: Date = new Date()
): { dueDate: Date; dueDateIso: string; daysRemaining: number; isOverdue: boolean } {
  const first = parseLocalDate(loan.firstEmiDate);
  const dueDate = addMonthsSafe(first, totalEmisPaid);
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const dueMidnight = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  const diffMs = dueMidnight.getTime() - todayMidnight.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const y = dueDate.getFullYear();
  const m = String(dueDate.getMonth() + 1).padStart(2, '0');
  const d = String(dueDate.getDate()).padStart(2, '0');
  return {
    dueDate,
    dueDateIso: `${y}-${m}-${d}`,
    daysRemaining,
    isOverdue: daysRemaining < 0,
  };
}

export function getDailySavingsGoal(emiAmount: number, daysRemaining: number): number {
  if (emiAmount <= 0) return 0;
  if (daysRemaining <= 0) return Math.round(emiAmount);
  const cappedWindow = Math.min(daysRemaining, 31);
  return Math.ceil(emiAmount / Math.max(1, cappedWindow));
}

export interface AmortizationPoint {
  month: number;
  balance: number;
}

export interface AmortizationResult {
  months: number;
  totalInterest: number;
  totalPaid: number;
  debtFreeDate: Date;
  debtFreeLabel: string;
  curve: AmortizationPoint[];
  completed: boolean;
}

export function simulateAmortization(params: {
  principal: number;
  annualRatePct: number;
  monthlyEmi: number;
  extraMonthly?: number;
  lumpSumPrepayment?: number;
  annualExtraEmi?: boolean;
  startDate?: Date;
  maxMonths?: number;
}): AmortizationResult {
  const {
    principal,
    annualRatePct,
    monthlyEmi,
    extraMonthly = 0,
    lumpSumPrepayment = 0,
    annualExtraEmi = false,
    startDate = new Date(),
    maxMonths = 480,
  } = params;

  const startBalance = Math.max(0, principal - Math.max(0, lumpSumPrepayment));
  const curve: AmortizationPoint[] = [{ month: 0, balance: Math.round(startBalance) }];

  if (startBalance <= 0) {
    return {
      months: 0,
      totalInterest: 0,
      totalPaid: Math.round(Math.max(0, Math.min(principal, lumpSumPrepayment))),
      debtFreeDate: startDate,
      debtFreeLabel: formatMonthYear(startDate),
      curve,
      completed: true,
    };
  }

  const monthlyRate = annualRatePct / 12 / 100;
  let balance = startBalance;
  let totalInterest = 0;
  let totalPaid = Math.min(principal, Math.max(0, lumpSumPrepayment));
  let month = 0;

  while (balance > 0.5 && month < maxMonths) {
    month += 1;
    const interest = balance * monthlyRate;
    const bonusEmi = annualExtraEmi && month % 12 === 0 ? monthlyEmi : 0;
    const plannedPayment = monthlyEmi + Math.max(0, extraMonthly) + bonusEmi;

    // Guard against negative amortization
    if (plannedPayment <= interest && monthlyRate > 0) {
      curve.push({ month, balance: Math.round(balance) });
      return {
        months: maxMonths,
        totalInterest: Math.round(totalInterest),
        totalPaid: Math.round(totalPaid),
        debtFreeDate: addMonthsSafe(startDate, maxMonths),
        debtFreeLabel: 'Needs higher EMI',
        curve,
        completed: false,
      };
    }

    const totalDue = balance + interest;
    const actualPayment = Math.min(totalDue, plannedPayment);
    totalInterest += interest;
    totalPaid += actualPayment;
    balance = Math.max(0, totalDue - actualPayment);

    if (month <= 12 || month % 3 === 0 || balance <= 0.5) {
      curve.push({ month, balance: Math.round(balance) });
    }
  }

  const debtFreeDate = addMonthsSafe(startDate, month);
  return {
    months: month,
    totalInterest: Math.round(totalInterest),
    totalPaid: Math.round(totalPaid),
    debtFreeDate,
    debtFreeLabel: formatMonthYear(debtFreeDate),
    curve,
    completed: balance <= 0.5,
  };
}

export function calculateWhatIfComparison(
  loan: LoanRecord,
  remainingPrincipal: number,
  extraMonthly: number,
  lumpSumPrepayment: number,
  referenceDate: Date = new Date()
) {
  const baseline = simulateAmortization({
    principal: remainingPrincipal,
    annualRatePct: loan.annualRatePct,
    monthlyEmi: loan.emiAmount,
    startDate: referenceDate,
  });

  const accelerated = simulateAmortization({
    principal: remainingPrincipal,
    annualRatePct: loan.annualRatePct,
    monthlyEmi: loan.emiAmount,
    extraMonthly,
    lumpSumPrepayment,
    startDate: referenceDate,
  });

  return {
    baseline,
    accelerated,
    interestSaved: Math.max(0, baseline.totalInterest - accelerated.totalInterest),
    monthsSaved: Math.max(0, baseline.months - accelerated.months),
  };
}

export function calculate13thEmiImpact(
  loan: LoanRecord,
  remainingPrincipal: number,
  referenceDate: Date = new Date()
) {
  const baseline = simulateAmortization({
    principal: remainingPrincipal,
    annualRatePct: loan.annualRatePct,
    monthlyEmi: loan.emiAmount,
    startDate: referenceDate,
  });

  const challenge = simulateAmortization({
    principal: remainingPrincipal,
    annualRatePct: loan.annualRatePct,
    monthlyEmi: loan.emiAmount,
    annualExtraEmi: true,
    startDate: referenceDate,
  });

  return {
    monthlyTarget: Math.ceil(loan.emiAmount / 12),
    dailyTarget: Math.ceil(loan.emiAmount / 365),
    interestSaved: Math.max(0, baseline.totalInterest - challenge.totalInterest),
    monthsSaved: Math.max(0, baseline.months - challenge.months),
    baseline,
    challenge,
  };
}

export function calculatePortfolioSummary(
  loans: LoanRecord[],
  payments: EmiPayment[],
  referenceDate: Date = new Date()
) {
  if (loans.length === 0) {
    return {
      totalOutstanding: 0,
      totalOriginalPrincipal: 0,
      totalMonthlyEmi: 0,
      nextEmiAmount: 0,
      nextEmiLoanName: '',
      nextEmiDaysRemaining: 0,
      nextEmiDueDate: null as Date | null,
      dailySavingsGoal: 0,
      estimatedDebtFreeLabel: 'No active loans',
      activeLoanCount: 0,
      totalEmisLogged: payments.length,
    };
  }

  let totalOutstanding = 0;
  let totalOriginalPrincipal = 0;
  let totalMonthlyEmi = 0;
  let aggregateDailySavings = 0;
  let activeLoanCount = 0;
  let furthestDebtFreeDate: Date | null = null;
  let furthestDebtFreeLabel = 'Debt-free';

  let soonestDue: {
    dueDate: Date;
    daysRemaining: number;
    amount: number;
    loanName: string;
  } | null = null;

  for (const loan of loans) {
    totalOriginalPrincipal += loan.principal;
    const stats = getLoanPaymentStats(loan, payments);
    if (stats.remainingPrincipal <= 0) continue;

    activeLoanCount += 1;
    totalOutstanding += stats.remainingPrincipal;
    totalMonthlyEmi += loan.emiAmount;

    const next = getNextEmiInfo(loan, stats.totalEmisPaid, referenceDate);
    aggregateDailySavings += getDailySavingsGoal(loan.emiAmount, next.daysRemaining);

    if (!soonestDue || next.dueDate.getTime() < soonestDue.dueDate.getTime()) {
      soonestDue = {
        dueDate: next.dueDate,
        daysRemaining: next.daysRemaining,
        amount: loan.emiAmount,
        loanName: loan.name,
      };
    }

    const sim = simulateAmortization({
      principal: stats.remainingPrincipal,
      annualRatePct: loan.annualRatePct,
      monthlyEmi: loan.emiAmount,
      startDate: referenceDate,
    });
    if (!furthestDebtFreeDate || sim.debtFreeDate.getTime() > furthestDebtFreeDate.getTime()) {
      furthestDebtFreeDate = sim.debtFreeDate;
      furthestDebtFreeLabel = sim.debtFreeLabel;
    }
  }

  return {
    totalOutstanding: Math.round(totalOutstanding),
    totalOriginalPrincipal: Math.round(totalOriginalPrincipal),
    totalMonthlyEmi: Math.round(totalMonthlyEmi),
    nextEmiAmount: soonestDue ? soonestDue.amount : 0,
    nextEmiLoanName: soonestDue ? soonestDue.loanName : '',
    nextEmiDaysRemaining: soonestDue ? soonestDue.daysRemaining : 0,
    nextEmiDueDate: soonestDue ? soonestDue.dueDate : null,
    dailySavingsGoal: Math.round(aggregateDailySavings),
    estimatedDebtFreeLabel: activeLoanCount === 0 ? 'Debt-free' : furthestDebtFreeLabel,
    activeLoanCount,
    totalEmisLogged: payments.length,
  };
}

export function validateLoanInput(input: {
  name: string;
  lender: string;
  principal: number;
  annualRatePct: number;
  tenureMonths: number;
  emiAmount: number;
  firstEmiDate: string;
}): string | null {
  if (!input.name.trim()) return 'Please enter a short label for this loan.';
  if (!input.lender.trim()) return 'Please enter the bank or lender name.';
  if (!Number.isFinite(input.principal) || input.principal < 1000) {
    return 'Loan amount must be at least ₹1,000.';
  }
  if (!Number.isFinite(input.annualRatePct) || input.annualRatePct < 0 || input.annualRatePct > 60) {
    return 'Interest rate must be between 0% and 60%.';
  }
  if (!Number.isFinite(input.tenureMonths) || input.tenureMonths < 1 || input.tenureMonths > 480) {
    return 'Tenure must be between 1 and 480 months.';
  }
  if (!Number.isFinite(input.emiAmount) || input.emiAmount <= 0) {
    return 'Monthly EMI amount must be greater than ₹0.';
  }
  if (!input.firstEmiDate) {
    return 'Please select your first EMI due date.';
  }
  return null;
}

export function validateContactInput(input: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): string | null {
  if (input.name.trim().length < 2) return 'Please enter your full name.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) return 'Please enter a valid email address.';
  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 10) return 'Please enter a valid 10-digit phone or WhatsApp number.';
  if (input.message.trim().length < 8) return 'Please share a short message about how we can help.';
  return null;
}
