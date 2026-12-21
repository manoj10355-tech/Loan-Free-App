import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Check,
  Calculator,
  CalendarClock,
  TrendingDown,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seedData';
import { SafeImage } from './SafeImage';
import { LoanFreeLogo } from './LoanFreeLogo';
import { formatINR, validateContactInput } from '../utils/loanMath';
import type { AppSection, InquiryRecord } from '../types/loan';

interface LandingWebsiteProps {
  totalOutstanding: number;
  dailySavingsGoal: number;
  debtFreeLabel: string;
  activeLoanCount: number;
  onOpenApp: (section?: AppSection) => void;
  onOpenRoadmap: () => void;
  onSaveInquiry: (inquiry: InquiryRecord) => void;
}

const CAPABILITIES = [
  {
    num: '01',
    title: 'Unified Loan Setup',
    desc: 'Record personal, bank, education, vehicle, home, and credit card EMIs with lender name, rate, tenure, and first due date in one place.',
    section: 'loans' as AppSection,
  },
  {
    num: '02',
    title: 'Daily Savings Goal',
    desc: 'Turn stressful month-end EMIs into a calm daily rupee target so you always know exactly how much to set aside before your next due date.',
    section: 'dashboard' as AppSection,
  },
  {
    num: '03',
    title: 'EMI Tracker & Timestamps',
    desc: 'Log every regular installment and extra prepayment with exact date, time, year, and payment method so you never lose track of paid EMIs.',
    section: 'tracker' as AppSection,
  },
  {
    num: '04',
    title: 'Pre-Due EMI Reminders',
    desc: 'Choose 7-day, 3-day, or 1-day reminder alerts before each lender debit to avoid late fees, bounce charges, and credit score dips.',
    section: 'reminders' as AppSection,
  },
  {
    num: '05',
    title: 'What-If Prepayment Calculator',
    desc: 'See exact months shaved off and rupees saved in interest when you increase your monthly EMI or pay a one-time annual bonus toward principal.',
    section: 'whatif' as AppSection,
  },
  {
    num: '06',
    title: '13th EMI Annual Challenge',
    desc: 'Set aside 1/12th of your EMI each month to fund one extra installment every year — cutting years off long-tenure home and education loans.',
    section: 'challenge' as AppSection,
  },
];

const PLANS = [
  {
    audience: 'For individual borrowers',
    name: 'Starter Free',
    price: '₹0',
    cadence: 'per month',
    highlight: false,
    ctaLabel: 'Start Free Now',
    action: 'app' as const,
    limits: [
      'Up to 3 active loans tracked',
      'Daily Savings Goal calculator',
      'Manual EMI tracker with timestamps',
      'What-If Prepayment simulator',
      '13th EMI Challenge board',
    ],
  },
  {
    audience: 'For multi-loan households',
    name: 'LoanFree Plus',
    price: '₹149',
    cadence: 'per month · planned launch',
    highlight: true,
    ctaLabel: 'Book Early Access',
    action: 'contact' as const,
    limits: [
      'Unlimited loans across all 6 categories',
      'WhatsApp & email reminder alerts (planned)',
      '1-click PDF repayment summary exports',
      'Multi-device cloud account sync (planned)',
      'Priority onboarding call with founder',
    ],
  },
  {
    audience: 'For financial counselors',
    name: 'Advisor Desk',
    price: '₹399',
    cadence: 'per month · planned launch',
    highlight: false,
    ctaLabel: 'Book Demo Call',
    action: 'contact' as const,
    limits: [
      'Up to 25 client repayment profiles',
      'Custom extra-payment scenario comparisons',
      'Early access to RBI AA sync (regulated phase)',
      'Dedicated WhatsApp support line',
      'Quarterly product feedback sessions',
    ],
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Seeing a ₹1,060 daily savings number instead of a ₹31,800 home EMI completely changed how I budget my salary each week.',
    name: 'Rohan Deshmukh',
    meta: 'Software Engineer, Pune · Home Loan borrower',
    outcome: 'Saved ₹4.1L projected interest via extra payments',
  },
  {
    quote:
      'I used to lose count of how many car EMIs were left. Logging every UPI payment with timestamps and joining the 13th EMI plan kept our family organized.',
    name: 'Ananya Nair',
    meta: 'Operations Lead, Kochi · Vehicle & Education Loans',
    outcome: 'Zero late charges across 14 consecutive months',
  },
  {
    quote:
      'The What-If calculator made it obvious that paying just ₹2,500 extra each month would close my personal loan nearly 9 months ahead of schedule.',
    name: 'Siddharth Verma',
    meta: 'Marketing Manager, Jaipur · Personal Loan borrower',
    outcome: 'Estimated debt-free date pulled forward by 9 months',
  },
];

export function LandingWebsite({
  totalOutstanding,
  dailySavingsGoal,
  debtFreeLabel,
  activeLoanCount,
  onOpenApp,
  onOpenRoadmap,
  onSaveInquiry,
}: LandingWebsiteProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [planInterest, setPlanInterest] = useState('LoanFree Plus (₹149/mo)');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<InquiryRecord | null>(null);

  const handlePlanSelect = (planName: string, action: 'app' | 'contact') => {
    if (action === 'app') {
      onOpenApp('dashboard');
      return;
    }
    setPlanInterest(planName);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validateContactInput({ name, email, phone, message });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    const record: InquiryRecord = {
      id: `inq-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      planInterest,
      message: message.trim(),
      submittedAt: new Date().toISOString(),
    };
    onSaveInquiry(record);
    setSubmitted(record);
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
  };

  const whatsappUrl =
    'https://wa.me/919876543210?text=Hello%20LoanFree%20Team%2C%20I%20would%20like%20to%20learn%20more%20about%20managing%20my%20EMIs.';

  return (
    <div className="bg-white text-[#0F1D21]">
      {/* 1. HERO SECTION */}
      <section id="home" className="border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 pt-12 pb-10 md:pt-16 md:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#0D7A5F] mb-4">
                Your loan. Your plan. Your freedom. <span aria-hidden="true">·</span> Bengaluru, India
              </p>
              <h1
                className="font-bold tracking-tight text-[#0B1F3A] headline-balance leading-[1.08] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
              >
                Know your exact date to become debt-free.
              </h1>
              <p className="text-base md:text-lg text-[#475569] leading-relaxed max-w-[54ch] mb-8">
                LoanFree brings your personal, home, vehicle, education, bank, and credit card EMIs
                into one calm repayment plan — with daily savings goals, due-date reminders, and the
                13th EMI Challenge.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenApp('dashboard')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D7A5F]"
                >
                  Open LoanFree App
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#0F1D21] border border-[#CBD5E1] hover:border-[#0D7A5F] hover:text-[#0D7A5F] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              </div>
              <p className="mt-5 text-xs text-[#64748B]">
                No bank login required to start <span aria-hidden="true">·</span> Founder beginner guide included in{' '}
                <button
                  type="button"
                  onClick={onOpenRoadmap}
                  className="underline underline-offset-2 text-[#0F1D21] hover:text-[#0D7A5F] cursor-pointer"
                >
                  Roadmap
                </button>
              </p>
            </div>

            {/* Right Visual Column */}
            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F6F8FA] aspect-[16/10] lg:aspect-auto lg:h-full">
                <SafeImage
                  src={IMAGE_ASSETS.hero}
                  alt="Sunlit modern Indian study desk with laptop displaying financial repayment charts and notebook"
                  fallbackLabel="LoanFree Repayment Planning Desk"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column live portfolio summary strip below hero split */}
          <div className="mt-12 pt-8 border-t border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            <div>
              <p className="text-xs text-[#64748B] mb-1">Active Sample Loans</p>
              <p className="text-2xl font-bold text-[#0F1D21] tabular-nums font-mono">
                {activeLoanCount}
              </p>
              <p className="text-xs text-[#475569] mt-1">Across 6 supported categories</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] mb-1">Tracked Principal</p>
              <p className="text-2xl font-bold text-[#0F1D21] tabular-nums font-mono">
                {formatINR(totalOutstanding)}
              </p>
              <p className="text-xs text-[#475569] mt-1">Updated live from your app</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] mb-1">Daily Savings Target</p>
              <p className="text-2xl font-bold text-[#0D7A5F] tabular-nums font-mono">
                {formatINR(dailySavingsGoal)}/day
              </p>
              <p className="text-xs text-[#475569] mt-1">To stay ahead of next EMIs</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] mb-1">Debt-Free Horizon</p>
              <p className="text-2xl font-bold text-[#0F1D21] tabular-nums">
                {debtFreeLabel}
              </p>
              <p className="text-xs text-[#475569] mt-1">Shorten with 13th EMI plan</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT US SECTION */}
      <section id="about" className="bg-[#F6F8FA] border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5">
              <div className="w-full h-full min-h-[280px] rounded-xl overflow-hidden border border-[#E2E8F0] bg-white aspect-[4/3] lg:aspect-auto">
                <SafeImage
                  src={IMAGE_ASSETS.founder}
                  alt="Manish Prasad, founder of LoanFree, working at a bright Bengaluru studio desk"
                  fallbackLabel="Manish Prasad · Founder of LoanFree"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#0D7A5F] mb-3">About LoanFree</p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#0F1D21] headline-balance mb-5">
                Created to turn loan anxiety into a clear daily habit.
              </h2>
              <p className="text-base text-[#475569] leading-relaxed mb-4 max-w-[64ch]">
                Founded by Manish Prasad, LoanFree started from a simple observation across Indian
                households: lenders make it easy to take a loan, yet rarely give borrowers a clear
                way to plan daily savings, track installments, or see how small extra payments cut
                years of interest.
              </p>
              <p className="text-base text-[#475569] leading-relaxed mb-7 max-w-[64ch]">
                Today’s web app runs safely in your browser with zero bank passwords required. In
                future regulated phases, LoanFree plans to connect read-only bank detection through
                RBI-approved Account Aggregator partners and explore optional UPI savings transfers —
                always with explicit user consent.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#CBD5E1]/70">
                <div>
                  <p className="text-sm font-semibold text-[#0F1D21]">First 100 Users</p>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Building directly with early Indian borrowers across home, vehicle, and education loans.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F1D21]">Zero Hidden Lending</p>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    LoanFree is a repayment companion — we never sell predatory loans or spam calls.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">Founder-Led Learning</p>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Follow our step-by-step FinTech roadmap tailored for non-technical builders.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Brand Identity Preview Kit */}
          <div className="mt-14 pt-10 border-t border-[#CBD5E1]/70">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-[#0D7A5F] mb-1">Brand Identity System</p>
                <h3 className="text-xl font-bold text-[#0B1F3A]">
                  Designed for mobile icons, web dashboards, and social media.
                </h3>
              </div>
              <p className="text-xs text-[#64748B]">Deep Navy #0B1F3A · Emerald #0D7A5F · White #FFFFFF</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex items-center justify-center min-h-[116px]">
                <LoanFreeLogo variant="lockup" theme="light" size="md" />
              </div>
              <div className="bg-[#0B1F3A] border border-[#0B1F3A] rounded-xl p-6 flex items-center justify-center min-h-[116px]">
                <LoanFreeLogo variant="lockup" theme="dark" size="md" />
              </div>
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex items-center justify-center gap-5 min-h-[116px]">
                <div className="text-center">
                  <LoanFreeLogo variant="icon" theme="light" size="lg" />
                  <p className="text-[11px] text-[#64748B] mt-2">App Icon</p>
                </div>
                <div className="text-center">
                  <LoanFreeLogo variant="icon" theme="light" size="md" />
                  <p className="text-[11px] text-[#64748B] mt-2">Header Mark</p>
                </div>
                <div className="text-center">
                  <LoanFreeLogo variant="icon" theme="light" size="sm" />
                  <p className="text-[11px] text-[#64748B] mt-2">Favicon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES / FEATURES & PRICING PLANS */}
      <section id="plans" className="border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#0D7A5F] mb-3">Core Features & Pricing</p>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#0F1D21] headline-balance">
                Every tool you need to stay ahead of every EMI.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp('whatif')}
              className="text-sm font-medium text-[#0D7A5F] hover:text-[#09634D] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try What-If Calculator live
            </button>
          </div>

          {/* Numbered capability grid with clean hairline separators */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E2E8F0] mb-20">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.num}
                className="p-7 border-r border-b border-[#E2E8F0] bg-white hover:bg-[#F9FBFA] transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-mono text-[#64748B] mb-3">{cap.num}.</p>
                  <h3 className="text-lg font-semibold text-[#0F1D21] mb-2.5">{cap.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-5">{cap.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenApp(cap.section)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A5F] hover:text-[#09634D] cursor-pointer w-fit"
                >
                  Open tool
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Transparent Pricing Tiers */}
          <div className="max-w-2xl mb-10">
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0F1D21] mb-2">
              Simple, honest pricing plans
            </h3>
            <p className="text-sm md:text-base text-[#475569]">
              Start free with full browser-local tracking. Paid tiers launch only after cloud sync
              and regulated integrations are live.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl p-7 flex flex-col justify-between border ${
                  plan.highlight
                    ? 'border-[#0D7A5F] bg-[#F5FAF8]'
                    : 'border-[#E2E8F0] bg-white'
                }`}
              >
                <div>
                  <p className="text-xs font-medium text-[#475569] mb-2">{plan.audience}</p>
                  <h4 className="text-xl font-bold text-[#0F1D21] mb-4">{plan.name}</h4>
                  <div className="flex items-baseline gap-2 mb-6 pb-6 border-b border-[#E2E8F0]">
                    <span className="text-4xl font-bold text-[#0F1D21] font-mono tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-xs text-[#64748B]">{plan.cadence}</span>
                  </div>
                  <ul className="space-y-3 text-sm text-[#334155] mb-8">
                    {plan.limits.map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#0D7A5F] shrink-0 mt-0.5" strokeWidth={2} />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handlePlanSelect(`${plan.name} (${plan.price}/mo)`, plan.action)}
                  className={`w-full py-2.5 px-4 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    plan.highlight
                      ? 'bg-[#0D7A5F] text-white hover:bg-[#09634D]'
                      : 'bg-[#0F1D21] text-white hover:bg-[#1E3238]'
                  }`}
                >
                  {plan.ctaLabel}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. GALLERY / PRODUCT SHOWCASE */}
      <section id="showcase" className="bg-[#F6F8FA] border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#0D7A5F] mb-3">Product Gallery</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#0F1D21] headline-balance">
              Designed for real household loans — click any preview to try it live.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Wide showcase item */}
            <button
              type="button"
              onClick={() => onOpenApp('dashboard')}
              className="lg:col-span-7 group text-left border border-[#E2E8F0] rounded-xl overflow-hidden bg-white hover:border-[#0D7A5F] transition-colors cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAEFF2]">
                <SafeImage
                  src={IMAGE_ASSETS.family}
                  alt="Indian couple reviewing household loan repayment plan together at dining table"
                  fallbackLabel="Home Loan Freedom Planning"
                  className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#64748B] mb-1">
                    Home & Family Loans <span aria-hidden="true">·</span> Live Dashboard
                  </p>
                  <h3 className="text-lg font-semibold text-[#0F1D21]">
                    Total debt snapshot & daily savings target
                  </h3>
                </div>
                <ArrowRight className="w-5 h-5 text-[#0D7A5F] shrink-0" />
              </div>
            </button>

            {/* Right column image + interactive module cards */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <button
                type="button"
                onClick={() => onOpenApp('tracker')}
                className="group text-left border border-[#E2E8F0] rounded-xl overflow-hidden bg-white hover:border-[#0D7A5F] transition-colors cursor-pointer"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#EAEFF2]">
                  <SafeImage
                    src={IMAGE_ASSETS.vehicle}
                    alt="Car keys and financial planner notebook on minimalist stone desk"
                    fallbackLabel="Vehicle & Personal Loan Tracker"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#64748B] mb-1">Vehicle & Personal EMIs</p>
                    <h3 className="text-base font-semibold text-[#0F1D21]">
                      Timestamped EMI payment log
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0D7A5F] shrink-0" />
                </div>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 flex-1">
                <button
                  type="button"
                  onClick={() => onOpenApp('whatif')}
                  className="text-left p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#0D7A5F] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <Calculator className="w-5 h-5 text-[#0D7A5F] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#0F1D21]">What-If Calculator</p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Compare extra monthly payments & lump sums
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenApp('challenge')}
                  className="text-left p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#0D7A5F] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <TrendingDown className="w-5 h-5 text-[#0D7A5F] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#0F1D21]">13th EMI Challenge</p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Save 1/12th monthly to cut years off loans
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenApp('reminders')}
                  className="text-left p-5 border border-[#E2E8F0] rounded-xl bg-white hover:border-[#0D7A5F] transition-colors flex items-center justify-between gap-4 cursor-pointer sm:col-span-2 lg:col-span-1"
                >
                  <div className="flex items-start gap-3.5">
                    <CalendarClock className="w-5 h-5 text-[#0D7A5F] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#0F1D21]">Smart EMI Reminders</p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        Countdown alerts before every bank debit
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS */}
      <section id="testimonials" className="border-b border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#0D7A5F] mb-3">Borrower Stories</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#0F1D21] headline-balance">
              Illustrative outcomes from structured EMI planning.
            </h2>
            <p className="text-xs text-[#64748B] mt-3">
              Representative borrower stories illustrating how LoanFree’s repayment workflows are used.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="border border-[#E2E8F0] rounded-xl p-7 bg-white flex flex-col justify-between"
              >
                <blockquote className="text-sm md:text-[15px] text-[#1E293B] leading-relaxed mb-6">
                  “{item.quote}”
                </blockquote>
                <figcaption className="pt-5 border-t border-[#E2E8F0]">
                  <p className="text-sm font-semibold text-[#0F1D21]">{item.name}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{item.meta}</p>
                  <p className="text-xs font-medium text-[#0D7A5F] mt-2.5">{item.outcome}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CONTACT SECTION */}
      <section id="contact" className="bg-[#F6F8FA]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Left Contact Info & Location Map Card */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div>
                <p className="text-xs font-medium text-[#0D7A5F] mb-3">Contact & Early Access</p>
                <h2 className="text-3xl font-bold tracking-tight text-[#0F1D21] mb-4">
                  Speak with the LoanFree founder team.
                </h2>
                <p className="text-sm md:text-base text-[#475569] leading-relaxed mb-7">
                  Want early access to LoanFree Plus, feedback on your loan plan, or partnership
                  discussions? Reach out directly on WhatsApp, phone, or email.
                </p>

                <div className="flex flex-wrap gap-3 mb-7">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                  <a
                    href="tel:+919876543210"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F1D21] bg-white border border-[#CBD5E1] hover:border-[#0D7A5F] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4" />
                    Call Now
                  </a>
                </div>

                <div className="space-y-3 text-sm text-[#334155]">
                  <p className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#0D7A5F] shrink-0" />
                    <span className="font-mono tabular-nums">+91 98765 43210</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#0D7A5F] shrink-0" />
                    <a href="mailto:hello@loanfree.in" className="hover:text-[#0D7A5F]">
                      hello@loanfree.in
                    </a>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#0D7A5F] shrink-0 mt-0.5" />
                    <span>Indiranagar, 100 Feet Road, Bengaluru, Karnataka 560038</span>
                  </p>
                </div>
              </div>

              {/* Clean Offline-Safe Stylized Map Card */}
              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                <svg
                  viewBox="0 0 420 180"
                  className="w-full h-44 block"
                  role="img"
                  aria-label="Map preview showing LoanFree base in Indiranagar, Bengaluru"
                >
                  <rect width="420" height="180" fill="#EDF2F0" />
                  <path d="M0 55 H420 M0 120 H420 M95 0 V180 M220 0 V180 M335 0 V180" stroke="#D5DFDC" strokeWidth="6" />
                  <path d="M0 155 Q150 95 290 105 T420 40" stroke="#FFFFFF" strokeWidth="9" fill="none" />
                  <path d="M60 0 L185 180" stroke="#FFFFFF" strokeWidth="5" fill="none" />
                  <rect x="242" y="22" width="76" height="44" rx="6" fill="#DCEAE5" />
                  <rect x="115" y="132" width="84" height="32" rx="6" fill="#DCEAE5" />
                  <circle cx="220" cy="100" r="20" fill="#0D7A5F" fillOpacity="0.16" />
                  <circle cx="220" cy="100" r="7" fill="#0D7A5F" stroke="#FFFFFF" strokeWidth="2.5" />
                  <text
                    x="220"
                    y="134"
                    textAnchor="middle"
                    fill="#0F1D21"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Indiranagar, Bengaluru
                  </text>
                </svg>
                <div className="px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="text-[#475569]">Mon–Sat · 9:30 AM – 6:30 PM IST</span>
                  <a
                    href="https://maps.google.com/?q=Indiranagar+Bengaluru+560038"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#0D7A5F] hover:underline"
                  >
                    Open Map
                  </a>
                </div>
              </div>
            </div>

            {/* Right Validated Contact Form */}
            <div className="lg:col-span-7">
              <div className="border border-[#E2E8F0] rounded-xl bg-white p-6 md:p-9">
                <h3 className="text-xl font-bold text-[#0F1D21] mb-1.5">Book a call or request access</h3>
                <p className="text-sm text-[#475569] mb-6">
                  Share your contact details and loan type. We reply within one working day.
                </p>

                {submitted ? (
                  <div className="rounded-xl border border-[#0D7A5F]/40 bg-[#F2F9F6] p-6">
                    <p className="text-base font-semibold text-[#095340] mb-2">
                      Request received — thank you, {submitted.name}.
                    </p>
                    <p className="text-sm text-[#2A3F42] leading-relaxed mb-4">
                      Your inquiry for <strong>{submitted.planInterest}</strong> has been saved.
                      You can also message us right away on WhatsApp for a faster reply.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setSubmitted(null)}
                        className="px-4 py-2 text-sm font-medium text-[#0F1D21] bg-white border border-[#CBD5E1] rounded-lg hover:border-[#0D7A5F] cursor-pointer"
                      >
                        Send Another Message
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenApp('dashboard')}
                        className="px-4 py-2 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg cursor-pointer"
                      >
                        Open LoanFree App
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {formError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-medium text-[#334155] mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g., Priya Kulkarni"
                          className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-phone" className="block text-xs font-medium text-[#334155] mb-1.5">
                          Phone / WhatsApp
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g., 9876543210"
                          className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1D21] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-medium text-[#334155] mb-1.5">
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-plan" className="block text-xs font-medium text-[#334155] mb-1.5">
                          Plan / Inquiry
                        </label>
                        <select
                          id="contact-plan"
                          value={planInterest}
                          onChange={(e) => setPlanInterest(e.target.value)}
                          className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1D21] bg-white focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                        >
                          <option>Starter Free (₹0/mo)</option>
                          <option>LoanFree Plus (₹149/mo)</option>
                          <option>Advisor Desk (₹399/mo)</option>
                          <option>Founder Feedback / Partnership</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-medium text-[#334155] mb-1.5">
                        How can LoanFree help you?
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us about your current loans or the features you need most..."
                        className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1D21] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full sm:w-auto px-7 py-3 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Book Now
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="bg-white border-t border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <LoanFreeLogo variant="lockup" theme="light" size="sm" />
            <p className="text-xs text-[#64748B]">
              © 2026 LoanFree · Founded by Manish Prasad · Repayment planning companion (not a lender or NBFC).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#475569]">
            <button
              type="button"
              onClick={() => onOpenApp('dashboard')}
              className="hover:text-[#0F1D21] cursor-pointer whitespace-nowrap"
            >
              Open App
            </button>
            <button
              type="button"
              onClick={onOpenRoadmap}
              className="hover:text-[#0F1D21] cursor-pointer whitespace-nowrap"
            >
              Founder Roadmap
            </button>
            <a href="#plans" className="hover:text-[#0F1D21] whitespace-nowrap">
              Plans
            </a>
            <a href="#contact" className="hover:text-[#0F1D21] whitespace-nowrap">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
