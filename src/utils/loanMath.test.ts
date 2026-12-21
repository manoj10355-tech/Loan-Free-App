import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMonthlyEmi,
  getDailySavingsGoal,
  getLoanPaymentStats,
  simulateAmortization,
  calculateWhatIfComparison,
  calculate13thEmiImpact,
  validateLoanInput,
  validateContactInput,
} from './loanMath';
import type { EmiPayment, LoanRecord } from '../types/loan';

const sampleLoan: LoanRecord = {
  id: 'loan-test-1',
  name: 'Test Home Loan',
  lender: 'SBI',
  category: 'Home Loan',
  principal: 1000000,
  annualRatePct: 9,
  tenureMonths: 120,
  emiAmount: 12668,
  firstEmiDate: '2026-01-05',
  initialPaidEmis: 10,
};

test('calculateMonthlyEmi matches standard reducing balance formula', () => {
  const emi = calculateMonthlyEmi(1000000, 9, 120);
  assert.equal(emi, 12668);
  assert.equal(calculateMonthlyEmi(120000, 0, 12), 10000);
});

test('getDailySavingsGoal divides EMI accurately by remaining days', () => {
  assert.equal(getDailySavingsGoal(15000, 15), 1000);
  assert.equal(getDailySavingsGoal(15000, 0), 15000);
  assert.equal(getDailySavingsGoal(31000, 45), 1000); // capped to 31-day monthly cycle
});

test('getLoanPaymentStats reduces remaining principal on regular and extra payments', () => {
  const payments: EmiPayment[] = [
    {
      id: 'p1',
      loanId: sampleLoan.id,
      amount: 12668,
      paidAt: '2026-11-05T09:30',
      mode: 'Auto-Debit',
      note: 'Nov EMI',
      type: 'Regular EMI',
    },
    {
      id: 'p2',
      loanId: sampleLoan.id,
      amount: 50000,
      paidAt: '2026-11-15T14:00',
      mode: 'UPI',
      note: 'Bonus prepayment',
      type: 'Extra Prepayment',
    },
  ];
  const stats = getLoanPaymentStats(sampleLoan, payments);
  assert.equal(stats.totalEmisPaid, 11);
  assert.ok(stats.remainingPrincipal < sampleLoan.principal - 50000);
  assert.ok(stats.progressPct > 5 && stats.progressPct < 100);
});

test('what-if prepayment saves both interest and months', () => {
  const result = calculateWhatIfComparison(sampleLoan, 900000, 3000, 50000, new Date(2026, 11, 1));
  assert.ok(result.interestSaved > 0);
  assert.ok(result.monthsSaved > 0);
  assert.ok(result.accelerated.months < result.baseline.months);
});

test('13th EMI challenge reduces tenure and interest', () => {
  const result = calculate13thEmiImpact(sampleLoan, 900000, new Date(2026, 11, 1));
  assert.equal(result.monthlyTarget, Math.ceil(sampleLoan.emiAmount / 12));
  assert.ok(result.interestSaved > 0);
  assert.ok(result.monthsSaved > 0);
});

test('simulateAmortization flags negative amortization when EMI is too low', () => {
  const sim = simulateAmortization({
    principal: 1000000,
    annualRatePct: 12,
    monthlyEmi: 5000,
  });
  assert.equal(sim.completed, false);
  assert.equal(sim.debtFreeLabel, 'Needs higher EMI');
});

test('validation helpers catch missing and invalid inputs', () => {
  assert.ok(
    validateLoanInput({
      name: '',
      lender: 'HDFC',
      principal: 500000,
      annualRatePct: 10,
      tenureMonths: 60,
      emiAmount: 10624,
      firstEmiDate: '2026-12-05',
    })
  );
  assert.equal(
    validateContactInput({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '9876543210',
      message: 'I want early access to LoanFree.',
    }),
    null
  );
  assert.ok(
    validateContactInput({
      name: 'Aarav',
      email: 'not-an-email',
      phone: '123',
      message: 'Hi',
    })
  );
});
