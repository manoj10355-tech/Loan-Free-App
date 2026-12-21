import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculate13thEmiPlanner,
  getDaysInYear,
  isLeapYear,
  getUniqueDepositsForLoan,
} from './thirteenthEmiMath';
import type { LoanRecord, ThirteenthEmiState } from '../types/loan';

const demoLoan: LoanRecord = {
  id: 'loan-10k',
  name: 'Personal Loan',
  lender: 'SBI',
  category: 'Personal Loan',
  principal: 300000,
  annualRatePct: 11,
  tenureMonths: 36,
  emiAmount: 10000,
  firstEmiDate: '2026-01-05',
  initialPaidEmis: 5,
};

test('isLeapYear and getDaysInYear handle leap and standard years accurately', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(getDaysInYear(2024), 366);
  assert.equal(isLeapYear(2026), false);
  assert.equal(getDaysInYear(2026), 365);
  assert.equal(isLeapYear(2028), true);
  assert.equal(getDaysInYear(2028), 366);
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2000), true);
});

test('13th EMI baseline calculates monthly (~834) and daily (~27.40) for ₹10,000 EMI over 365 days', () => {
  const state: ThirteenthEmiState = {
    loanId: demoLoan.id,
    year: 2027,
    completedMonths: [],
    targetDate: '2027-12-21',
    planMode: 'monthly',
    plannedMonthlyAmount: 1000,
    plannedDailyAmount: 30,
    customAmount: 250,
    customFrequency: 'weekly',
    deposits: [],
  };
  const result = calculate13thEmiPlanner({
    loan: demoLoan,
    remainingPrincipal: 260000,
    state,
    referenceDate: new Date(2026, 11, 21), // Dec 21, 2026 -> 365 days to Dec 21, 2027
  });

  assert.equal(result.remainingDays, 365);
  assert.equal(result.baselineMonthlyRequired, 834);
  assert.equal(result.baselineDailyRequired, 27.4);
  assert.equal(result.isPlanSufficient, true);
  assert.ok(result.projectedDelta > 1900); // ~₹12,000 projected - ₹10,000 target
});

test('daily savings plan handles exact remaining window (₹12,000 target / 300 days = ₹40/day)', () => {
  const loan12k: LoanRecord = { ...demoLoan, id: 'loan-12k', emiAmount: 12000 };
  const ref = new Date(2026, 0, 1); // Jan 1, 2026
  const target = new Date(2026, 9, 28); // +300 days
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');

  const state: ThirteenthEmiState = {
    loanId: loan12k.id,
    year: 2026,
    completedMonths: [],
    targetDate: `${y}-${m}-${d}`,
    planMode: 'daily',
    plannedMonthlyAmount: 1000,
    plannedDailyAmount: 50,
    customAmount: 300,
    customFrequency: 'weekly',
    deposits: [],
  };

  const result = calculate13thEmiPlanner({
    loan: loan12k,
    remainingPrincipal: 260000,
    state,
    referenceDate: ref,
  });

  assert.equal(result.remainingDays, 300);
  assert.equal(result.dailySavingsRequired, 40);
  assert.equal(result.projectedTotalByTargetDate, 15000);
  assert.equal(result.projectedDelta, 3000);
  assert.equal(result.isPlanSufficient, true);
});

test('deduplicates deposit IDs and separates surplus when saved exceeds target', () => {
  const deposits = [
    { id: 'dup-1', loanId: demoLoan.id, amount: 6000, savedAt: '2026-11-01', note: 'First' },
    { id: 'dup-1', loanId: demoLoan.id, amount: 6000, savedAt: '2026-11-01', note: 'Duplicate' },
    { id: 'dep-2', loanId: demoLoan.id, amount: 5500, savedAt: '2026-12-01', note: 'Second' },
  ];
  const unique = getUniqueDepositsForLoan(deposits, demoLoan.id);
  assert.equal(unique.length, 2);

  const state: ThirteenthEmiState = {
    loanId: demoLoan.id,
    year: 2027,
    completedMonths: [],
    targetDate: '2027-12-21',
    planMode: 'monthly',
    plannedMonthlyAmount: 500,
    plannedDailyAmount: 20,
    customAmount: 200,
    customFrequency: 'weekly',
    deposits,
  };
  const result = calculate13thEmiPlanner({
    loan: demoLoan,
    remainingPrincipal: 260000,
    state,
    referenceDate: new Date(2026, 11, 21),
  });

  assert.equal(result.totalSaved, 11500);
  assert.equal(result.remainingToSave, 0);
  assert.equal(result.surplusSaved, 1500);
  assert.equal(result.progressPct, 100);
  assert.equal(result.estimatedPaymentDateLabel, 'Ready now');
});

test('handles partial month and flags insufficient plan cleanly', () => {
  const state: ThirteenthEmiState = {
    loanId: demoLoan.id,
    year: 2027,
    completedMonths: [],
    targetDate: '2027-01-05', // 15 days left from Dec 21, 2026
    planMode: 'monthly',
    plannedMonthlyAmount: 500,
    plannedDailyAmount: 100,
    customAmount: 200,
    customFrequency: 'weekly',
    deposits: [
      { id: 'd1', loanId: demoLoan.id, amount: 2000, savedAt: '2026-12-01', note: 'Start' },
    ],
  };

  const result = calculate13thEmiPlanner({
    loan: demoLoan,
    remainingPrincipal: 260000,
    state,
    referenceDate: new Date(2026, 11, 21),
  });

  assert.equal(result.remainingDays, 15);
  assert.equal(result.remainingToSave, 8000);
  assert.equal(result.isPlanSufficient, false);
  assert.ok(result.projectedDelta < 0);
});
