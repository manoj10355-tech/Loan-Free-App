import { useState } from 'react';
import { ArrowRight, CheckSquare, Square, ExternalLink } from 'lucide-react';

interface FounderRoadmapViewProps {
  task1Done: boolean;
  task1Notes: string;
  onToggleTask1: () => void;
  onSaveTask1Notes: (notes: string) => void;
  onOpenApp: () => void;
}

const PLATFORMS = [
  {
    platform: 'Web App',
    howUsersOpen: 'Any browser link (Chrome, Safari)',
    costToLaunch: 'Free to ₹1,500/yr domain',
    bestFirstStep: 'Yes — launch here first for your first 100 users',
    exampleTools: 'Google AI Studio, Netlify, Vercel, Glide',
  },
  {
    platform: 'Android App',
    howUsersOpen: 'Google Play Store download',
    costToLaunch: '$25 one-time (~₹2,100) developer fee',
    bestFirstStep: 'Stage 2 — after testing Web App with 20+ users',
    exampleTools: 'FlutterFlow, Glide PWA wrapper, React Native',
  },
  {
    platform: 'iOS App',
    howUsersOpen: 'Apple App Store download',
    costToLaunch: '$99/year (~₹8,300/yr) Apple fee',
    bestFirstStep: 'Stage 3 — once Android & Web prove real demand',
    exampleTools: 'FlutterFlow, Expo React Native',
  },
  {
    platform: 'Desktop App',
    howUsersOpen: 'Installed on Windows / Mac laptop',
    costToLaunch: 'Usually not needed early on',
    bestFirstStep: 'Skip for now — web browsers already work on laptops',
    exampleTools: 'Progressive Web App (install from Chrome)',
  },
];

const ROADMAP_PHASES = [
  {
    number: '01',
    title: 'Understand Fundamentals & Talk to Borrowers',
    timeframe: 'Weeks 1–2 · Zero Coding',
    goal: 'Validate what real Indian borrowers struggle with before spending money.',
    tools: 'Google Docs, Google Sheets, WhatsApp interviews',
    outcome: 'Write down 10 real borrower stories and confirm the exact 3 features they would use every week.',
  },
  {
    number: '02',
    title: 'Design Simple Screens (No Code)',
    timeframe: 'Weeks 3–4 · Free Tools',
    goal: 'Draw every screen on paper first, then turn your sketches into clean screens.',
    tools: 'Notebook & pen, Figma (free plan), Excalidraw',
    outcome: 'Clear screen flow for Loan Setup, Dashboard, EMI Tracker, Daily Savings Goal, and 13th EMI Challenge.',
  },
  {
    number: '03',
    title: 'Build Working Web App Prototype (MVP)',
    timeframe: 'Weeks 5–8 · AI-Assisted',
    goal: 'Use this live LoanFree web app to test math, tracking, and design with zero server cost.',
    tools: 'AI Studio Build, GitHub (free account), Firebase (when ready for cloud login)',
    outcome: 'Shareable website link that works on both laptops and mobile phones.',
  },
  {
    number: '04',
    title: 'Add Real Accounts, Database & Security Basics',
    timeframe: 'Months 3–4 · Guided Setup',
    goal: 'Let users safely register, sign in, recover passwords, and sync loans across devices.',
    tools: 'Firebase Auth + Firestore (free Spark plan) or Supabase',
    outcome: 'Each user only sees their own private loan records with encrypted HTTPS connections.',
  },
  {
    number: '05',
    title: 'Get First 100 Real Indian Users',
    timeframe: 'Months 4–6 · Launch & Feedback',
    goal: 'Launch a clean Android Play Store / Web version, listen to real feedback, and fix friction.',
    tools: 'Google Play Console ($25 one-time), WhatsApp feedback group, simple analytics',
    outcome: '100 active borrowers tracking EMIs regularly and giving honest testimonials.',
  },
  {
    number: '06',
    title: 'India FinTech Compliance & Bank Integrations',
    timeframe: 'Month 6+ · Professional Partners',
    goal: 'Register company, comply with privacy laws, and explore regulated Account Aggregator / UPI flows.',
    tools: 'Licensed CA/CS, cybersecurity auditor, RBI-regulated AA partner (e.g., Setu, Sahamati ecosystem)',
    outcome: 'Compliant Private Limited startup ready for bank partnerships, revenue, and scale.',
  },
];

const COMPLIANCE_NOTES = [
  {
    topic: 'Business Registration',
    detail: 'Start by testing free with zero company cost. Before charging subscriptions or linking banks, consult a Chartered Accountant (CA) about registering a Sole Proprietorship, LLP, or Private Limited company.',
  },
  {
    topic: 'DPDP Act 2023 (Data Privacy)',
    detail: 'Because you handle personal financial figures, India requires clear user consent, a plain-language privacy policy, encrypted storage, and a way for users to delete their account data.',
  },
  {
    topic: 'Account Aggregator (AA) Rules',
    detail: 'Never ask users for bank passwords or OTPs. When ready for automatic EMI detection, work with an RBI-licensed Account Aggregator partner so users approve read-only consent safely.',
  },
  {
    topic: 'No Unlicensed Lending Claims',
    detail: 'LoanFree is a planning and repayment companion — not a lender or NBFC. Clearly state that LoanFree does not issue loans or give guaranteed investment advice.',
  },
];

export function FounderRoadmapView({
  task1Done,
  task1Notes,
  onToggleTask1,
  onSaveTask1Notes,
  onOpenApp,
}: FounderRoadmapViewProps) {
  const [draftNotes, setDraftNotes] = useState(task1Notes);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSaveNotes = () => {
    onSaveTask1Notes(draftNotes);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)]">
      {/* Intro Band */}
      <section className="border-b border-[#E2E8F0] bg-[#F6F8FA]">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#0D7A5F] mb-3">
              Founder Learning Guide · Written for Complete Beginners
            </p>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#0F1D21] headline-balance leading-[1.12] mb-5">
              Manish Prasad’s step-by-step roadmap to build LoanFree
            </h1>
            <p className="text-base md:text-lg text-[#475569] leading-relaxed max-w-[68ch]">
              You do not need to learn coding overnight to start a real FinTech company. Every software
              app is simply a clear solution to a human problem, broken into screens, simple rules, and
              saved records. Start with Task 1 below before touching anything technical.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenApp}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0D7A5F] hover:bg-[#09634D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Working Prototype
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#task-1"
                className="text-sm font-medium text-[#0F1D21] hover:text-[#0D7A5F] underline underline-offset-4 whitespace-nowrap"
              >
                Jump to Task 1
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Only Task 1 — Focused First Assignment */}
      <section id="task-1" className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16 border-b border-[#E2E8F0]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#0D7A5F] mb-2">Your Only Task Right Now</p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0F1D21] mb-4">
              Task 1: Talk to 5 real people who pay monthly EMIs
            </h2>
            <p className="text-sm md:text-base text-[#475569] leading-relaxed mb-5">
              Before you download software, buy a domain, or write code, real founders check how people
              currently solve the problem. Spend 10 minutes with 5 friends, family members, or colleagues
              who have a Home, Vehicle, Personal, Education, or Credit Card EMI.
            </p>
            <button
              type="button"
              onClick={onToggleTask1}
              className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                task1Done
                  ? 'bg-[#E9F5F1] border-[#0D7A5F] text-[#095340]'
                  : 'bg-white border-[#CBD5E1] text-[#0F1D21] hover:border-[#0D7A5F]'
              }`}
            >
              {task1Done ? (
                <CheckSquare className="w-4 h-4 text-[#0D7A5F]" />
              ) : (
                <Square className="w-4 h-4 text-[#64748B]" />
              )}
              {task1Done ? 'Task 1 Completed' : 'Mark Task 1 as Completed'}
            </button>
          </div>

          <div className="lg:col-span-7 border border-[#E2E8F0] rounded-xl p-6 md:p-8 bg-white">
            <h3 className="text-base font-semibold text-[#0F1D21] mb-4">
              Ask these 4 exact questions (write answers in a notebook or below)
            </h3>
            <ol className="space-y-3 text-sm text-[#334155] mb-6 list-decimal list-inside">
              <li>Which loans or EMIs are you currently paying, and how do you remember due dates?</li>
              <li>Have you ever paid a late fee or struggled to arrange money right before an EMI date?</li>
              <li>Do you know roughly how much total interest you will pay if you make zero extra payments?</li>
              <li>If a free app told you the exact rupee amount to save every day for your next EMI, would you use it?</li>
            </ol>

            <label
              htmlFor="task1-notes"
              className="block text-xs font-medium text-[#475569] mb-2"
            >
              Your private Task 1 notes (saved locally in this browser)
            </label>
            <textarea
              id="task1-notes"
              rows={4}
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              placeholder="Example: Person 1 (brother) has a car EMI on the 10th and forgets once a year. Liked the Daily Savings Goal idea..."
              className="w-full rounded-lg border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F1D21] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/30 focus:border-[#0D7A5F]"
            />
            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="text-xs text-[#64748B]">
                {savedFeedback ? 'Notes saved locally.' : 'Complete Task 1 before moving to screen design.'}
              </span>
              <button
                type="button"
                onClick={handleSaveNotes}
                className="px-4 py-2 text-sm font-medium text-white bg-[#0F1D21] hover:bg-[#1E3238] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Plain-English App Platform Comparison */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16 border-b border-[#E2E8F0]">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0F1D21] mb-3">
            Web App vs. Android App vs. iOS App vs. Desktop App
          </h2>
          <p className="text-sm md:text-base text-[#475569] leading-relaxed">
            In simple words, these are just different ways users open the same product. Starting with
            a Web App saves money and lets you fix mistakes in minutes instead of waiting days for app
            store approvals.
          </p>
        </div>

        <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F6F8FA] border-b border-[#E2E8F0] text-xs font-semibold text-[#334155]">
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">How Users Open It</th>
                <th className="py-3.5 px-4">Starting Cost</th>
                <th className="py-3.5 px-4">Recommended Timing</th>
                <th className="py-3.5 px-4">Beginner Tools</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {PLATFORMS.map((row) => (
                <tr key={row.platform} className="hover:bg-[#F9FAFB]">
                  <td className="py-4 px-4 font-semibold text-[#0F1D21] whitespace-nowrap">
                    {row.platform}
                  </td>
                  <td className="py-4 px-4 text-[#475569]">{row.howUsersOpen}</td>
                  <td className="py-4 px-4 font-mono tabular-nums text-xs text-[#0F1D21] whitespace-nowrap">
                    {row.costToLaunch}
                  </td>
                  <td className="py-4 px-4 text-[#0D7A5F] font-medium">{row.bestFirstStep}</td>
                  <td className="py-4 px-4 text-[#475569]">{row.exampleTools}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6-Stage Roadmap */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16 border-b border-[#E2E8F0]">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0F1D21] mb-3">
            The 6-stage journey from zero to Indian FinTech startup
          </h2>
          <p className="text-sm md:text-base text-[#475569]">
            Follow one stage at a time. Only hire developers, lawyers, and security auditors when you
            reach Stage 6 or handle live bank connections.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ROADMAP_PHASES.map((phase) => (
            <article
              key={phase.number}
              className="border border-[#E2E8F0] rounded-xl p-6 bg-white flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-medium text-[#64748B] mb-2">
                  Stage {phase.number} <span aria-hidden="true">·</span> {phase.timeframe}
                </div>
                <h3 className="text-lg font-semibold text-[#0F1D21] mb-2 leading-snug">
                  {phase.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed mb-4">{phase.goal}</p>
              </div>
              <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-[#0F1D21]">Tools: </span>
                  <span className="text-[#475569]">{phase.tools}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#0F1D21]">Goal: </span>
                  <span className="text-[#475569]">{phase.outcome}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Indian FinTech Legal & Regulatory Basics */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F1D21] mb-3">
              Indian legal & regulatory basics
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed mb-4">
              Plain-English checklist of what every Indian FinTech founder should understand before a
              public commercial launch. Always confirm final legal steps with a qualified Indian CA or
              lawyer.
            </p>
            <a
              href="https://sahamati.org.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D7A5F] hover:text-[#09634D] underline underline-offset-4"
            >
              Learn about India Account Aggregator
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
            {COMPLIANCE_NOTES.map((item) => (
              <div key={item.topic} className="py-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <h3 className="text-sm font-semibold text-[#0F1D21]">{item.topic}</h3>
                <p className="text-sm text-[#475569] sm:col-span-2 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
