import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { getErrorMessage } from "@/services/api";
import { submitContact } from "@/services/contact";
import { useAuthStore } from "@/store/authStore";

function followOnAuthState(pathname: string | undefined): { from: string } | undefined {
  if (!pathname) return undefined;
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return undefined;
  const base = pathname.split("?")[0] ?? "";
  if (["/", "/login", "/signup", "/forgot-password"].includes(base)) return undefined;
  if (base.startsWith("/reset-password")) return undefined;
  return { from: pathname };
}

const navLinks = [
  { href: "#product", label: "Product" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#testimonials", label: "Customers" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={`shrink-0 text-indigo-600 dark:text-indigo-400 ${className}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function LandingPage() {
  const access = useAuthStore((s) => s.access);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const authState = followOnAuthState((location.state as { from?: string } | null)?.from);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const logoScrollTop = () => {
    if (location.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-6">
          <Link
            to="/"
            onClick={logoScrollTop}
            className="shrink-0 text-sm font-semibold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
          >
            <span className="text-indigo-600 dark:text-indigo-400">Proposa</span>
            <span className="text-zinc-400">.ai</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 md:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
              aria-expanded={mobileNavOpen}
              aria-label="Menu"
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
                {mobileNavOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
            {!access ? (
              <>
                <Link to="/login" state={authState} className="hidden sm:block">
                  <Button variant="ghost" className="!py-2">
                    Log in
                  </Button>
                </Link>
                <Link to="/signup" state={authState}>
                  <Button className="!py-2">Get started</Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/app" className="hidden sm:block">
                  <Button className="!py-2">Open app</Button>
                </Link>
                <Button
                  variant="ghost"
                  className="!py-2 hidden sm:inline-flex"
                  onClick={() => {
                    clearAuth();
                    navigate("/");
                  }}
                >
                  Sign out
                </Button>
              </>
            )}
          </div>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-zinc-200/80 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
            <div className="flex flex-col gap-0.5">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300"
                >
                  {item.label}
                </a>
              ))}
              {!access ? (
                <Link to="/login" state={authState} className="mt-2">
                  <Button variant="secondary" className="w-full !py-2">
                    Log in
                  </Button>
                </Link>
              ) : (
                <div className="mt-2 flex flex-col gap-2">
                  <Link to="/app">
                    <Button className="w-full !py-2">Open app</Button>
                  </Link>
                  <Button
                    variant="secondary"
                    className="w-full !py-2"
                    onClick={() => {
                      clearAuth();
                      setMobileNavOpen(false);
                    }}
                  >
                    Sign out
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-zinc-200/60 dark:border-zinc-800">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.18),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.12),transparent)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,zinc-200_1px,transparent_1px),linear-gradient(to_bottom,zinc-200_1px,transparent_1px)] bg-[size:64px_64px] opacity-[0.35] dark:bg-[linear-gradient(to_right,zinc-800_1px,transparent_1px),linear-gradient(to_bottom,zinc_800_1px,transparent_1px)] dark:opacity-25" />
          <div className="relative mx-auto max-w-[1200px] px-6 pb-20 pt-16 sm:pb-28 sm:pt-20 lg:pt-28">
            <div className="mx-auto max-w-3xl text-center animate-in-page">
              <p className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                Trusted by fast-moving teams
              </p>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-zinc-50">
                Close faster with proposals that sound like you — at scale
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
                Turn structured inputs into polished, client-ready proposals in minutes. Edit with confidence, version
                every snapshot, export to PDF, and share a read-only link — without losing your voice.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                {!access ? (
                  <>
                    <Link to="/signup" state={authState}>
                      <Button className="!px-6 !py-3 text-base shadow-lg shadow-indigo-600/20">Start free</Button>
                    </Link>
                    <a href="#contact">
                      <Button variant="secondary" className="!px-6 !py-3 text-base">
                        Talk to us
                      </Button>
                    </a>
                  </>
                ) : (
                  <>
                    <Link to="/app">
                      <Button className="!px-6 !py-3 text-base shadow-lg shadow-indigo-600/20">Open app</Button>
                    </Link>
                    <a href="#contact">
                      <Button variant="secondary" className="!px-6 !py-3 text-base">
                        Talk to us
                      </Button>
                    </a>
                  </>
                )}
              </div>
              {!access && <p className="mt-4 text-xs text-zinc-500">No credit card required · Cancel anytime</p>}
            </div>

            <div className="mx-auto mt-16 max-w-4xl">
              <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-2 shadow-xl shadow-zinc-950/5 backdrop-blur dark:border-zinc-700/80 dark:bg-zinc-900/60 dark:shadow-none">
                <div className="overflow-hidden rounded-xl border border-zinc-100 bg-gradient-to-br from-zinc-50 to-white dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
                  <div className="flex items-center gap-2 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
                    <span className="ml-3 text-xs font-medium text-zinc-500">Client preview</span>
                    <span className="ml-auto hidden rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600 sm:inline dark:bg-zinc-800 dark:text-zinc-400">
                      Read-only share
                    </span>
                  </div>
                  <div className="max-h-[min(520px,70vh)] overflow-y-auto p-6 text-left sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200/80 pb-6 dark:border-zinc-800">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          Prepared for
                        </p>
                        <p className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Meridian Labs</p>
                        <p className="mt-0.5 text-sm text-zinc-500">Product &amp; Engineering leadership</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Issued</p>
                        <p className="mt-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">April 8, 2026</p>
                        <p className="mt-1 text-xs text-zinc-500">Ref: ML-2026-04</p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Digital platform refresh</h2>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Thank you for the opportunity to partner on Meridian&apos;s next chapter. This proposal outlines a
                        phased approach to modernize your customer-facing experience, migrate legacy content, and
                        establish a measurable foundation for ongoing iteration — with clear milestones and investment
                        options.
                      </p>
                    </div>

                    <div className="mt-7">
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Introduction</h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        Based on our discovery session, priorities are faster time-to-publish for marketing, improved
                        mobile performance, and a component system your team can extend without an agency for every tweak.
                      </p>
                    </div>

                    <div className="mt-7">
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Scope of work</h3>
                      <ul className="mt-3 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" aria-hidden />
                          <span>
                            <strong className="font-medium text-zinc-800 dark:text-zinc-200">Discovery &amp; IA:</strong>{" "}
                            sitemap, content audit, and prioritized backlog (2 weeks).
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" aria-hidden />
                          <span>
                            <strong className="font-medium text-zinc-800 dark:text-zinc-200">Design system:</strong> Figma
                            library, tokens, and accessibility pass aligned to WCAG 2.2 AA.
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" aria-hidden />
                          <span>
                            <strong className="font-medium text-zinc-800 dark:text-zinc-200">Build &amp; migration:</strong>{" "}
                            Next.js front-end, CMS integration, redirects, and UAT sign-off (10 weeks).
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-7 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                          Timeline
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          <strong className="font-medium text-zinc-800 dark:text-zinc-200">~12 weeks</strong> from kickoff,
                          with weekly demos and a staging environment for review.
                        </p>
                      </div>
                      <div className="rounded-xl border border-zinc-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                          Investment
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          <strong className="font-medium text-zinc-800 dark:text-zinc-200">$48k–$62k</strong> fixed-fee range
                          depending on CMS choice; optional care plan quoted separately.
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 rounded-lg border border-dashed border-indigo-200/80 bg-indigo-50/50 px-4 py-3 dark:border-indigo-500/20 dark:bg-indigo-500/5">
                      <p className="text-xs font-medium text-indigo-800 dark:text-indigo-200">
                        This is how your shared link looks to clients — clean, readable, no dashboard chrome.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-zinc-200/60 bg-white py-10 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto max-w-[1200px] px-6">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-zinc-500">Teams ship with</p>
            <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {["Northwind Studio", "Meridian Labs", "Atlas Creative", "Brightline", "Harbor & Co."].map((name) => (
                <span
                  key={name}
                  className="text-sm font-semibold text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-600 dark:hover:text-zinc-400"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="product" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-2xl">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Product
              </h2>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Everything you need to go from blank page to signed deal
              </p>
              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
                Built for operators who care about tone, structure, and a paper trail — not generic fluff.
              </p>
            </div>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "AI that follows your brief",
                  body: "Backend-controlled prompts merge client context, scope, pricing, and tone for repeatable, high-quality drafts.",
                },
                {
                  title: "Editor you actually want",
                  body: "Rich text with structure: headings, lists, emphasis — tuned for long-form business writing.",
                },
                {
                  title: "Version snapshots",
                  body: "Save named checkpoints and restore when experiments go sideways. Your team stays unblocked.",
                },
                {
                  title: "PDF & share links",
                  body: "One-click export for stakeholders; public read-only links when you don’t want another attachment.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <CheckIcon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-y border-zinc-200/60 bg-white py-20 sm:py-24 dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                How it works
              </h2>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Three steps. Under ten minutes.
              </p>
            </div>
            <div className="mt-14 grid gap-8 lg:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Capture the deal context",
                  body: "Client, project story, scope boundaries, pricing posture, and voice — once, in a structured flow.",
                },
                {
                  step: "02",
                  title: "Generate and refine",
                  body: "Get a strong first draft, then edit inline. Debounced saves keep progress safe while you iterate.",
                },
                {
                  step: "03",
                  title: "Deliver professionally",
                  body: "Export PDF for procurement, or share a clean link. Version snapshots when you need a rewind.",
                },
              ].map((item) => (
                <div key={item.step} className="relative rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-8 dark:border-zinc-800 dark:bg-zinc-950/50">
                  <span className="text-4xl font-semibold tabular-nums text-indigo-200 dark:text-indigo-900/40">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="testimonials" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="max-w-2xl">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Customers
              </h2>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Loved by people who live in proposals
              </p>
            </div>
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {[
                {
                  quote:
                    "We cut first-draft time by more than half. The output matches how we talk to clients — not robotic boilerplate.",
                  name: "Elena Vásquez",
                  role: "Partner, Meridian Labs",
                  initials: "EV",
                },
                {
                  quote:
                    "Version snapshots saved us during a last-minute scope change. We restored, branched the copy, and still shipped on time.",
                  name: "James Okonkwo",
                  role: "Head of Delivery, Brightline",
                  initials: "JO",
                },
                {
                  quote:
                    "Share links replaced huge email threads. Clients get one URL; we stay in control of the narrative.",
                  name: "Sarah Chen",
                  role: "Founder, Harbor & Co.",
                  initials: "SC",
                },
              ].map((t) => (
                <blockquote
                  key={t.name}
                  className="flex flex-col rounded-2xl border border-zinc-200/80 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <p className="flex-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="mt-6 flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                      aria-hidden
                    >
                      {t.initials}
                    </div>
                    <div>
                      <cite className="not-italic text-sm font-semibold text-zinc-900 dark:text-zinc-100">{t.name}</cite>
                      <p className="text-xs text-zinc-500">{t.role}</p>
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 border-y border-zinc-200/60 bg-white py-20 sm:py-24 dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Pricing
              </h2>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Simple tiers. Start free, scale when you’re ready.
              </p>
              <p className="mt-4 text-zinc-600 dark:text-zinc-400">
                Annual billing discounts for teams — talk to us on the Enterprise plan.
              </p>
            </div>
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {[
                {
                  name: "Starter",
                  price: "$0",
                  period: "forever",
                  blurb: "Solo operators validating the workflow.",
                  features: ["3 active proposals", "AI generation", "Rich editor & PDF export", "Share links"],
                  cta: "Get started",
                  highlight: false,
                },
                {
                  name: "Professional",
                  price: "$29",
                  period: "/ seat / mo",
                  blurb: "Agencies and consultants shipping weekly.",
                  features: [
                    "Unlimited proposals",
                    "Version history & restore",
                    "Priority generation queue",
                    "Email support (24h)",
                  ],
                  cta: "Start trial",
                  highlight: true,
                },
                {
                  name: "Enterprise",
                  price: "Custom",
                  period: "",
                  blurb: "Security, SSO, and procurement-friendly rollout.",
                  features: ["Dedicated success manager", "SLA & audit trail", "Custom retention & DPA", "Invoice billing"],
                  cta: "Contact sales",
                  highlight: false,
                  href: "#contact",
                },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className={`relative flex flex-col rounded-2xl border p-8 ${
                    tier.highlight
                      ? "border-indigo-500/40 bg-indigo-50/50 shadow-lg shadow-indigo-500/10 dark:border-indigo-500/30 dark:bg-indigo-500/10"
                      : "border-zinc-200/80 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-950/50"
                  }`}
                >
                  {tier.highlight && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{tier.name}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{tier.blurb}</p>
                  <p className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                      {tier.price}
                    </span>
                    {tier.period && (
                      <span className="text-sm text-zinc-500 dark:text-zinc-400">{tier.period}</span>
                    )}
                  </p>
                  <ul className="mt-6 flex flex-1 flex-col gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                    {tier.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <CheckIcon />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    {"href" in tier && tier.href ? (
                      <a href={tier.href} className="block">
                        <Button variant={tier.highlight ? "primary" : "secondary"} className="w-full !py-2.5">
                          {tier.cta}
                        </Button>
                      </a>
                    ) : (
                      <Link to="/signup" state={authState} className="block">
                        <Button variant={tier.highlight ? "primary" : "secondary"} className="w-full !py-2.5">
                          {tier.cta}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-[720px] px-6">
            <h2 className="text-center text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              FAQ
            </h2>
            <p className="mt-2 text-center text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Answers before you sign up
            </p>
            <div className="mt-10 space-y-3">
              {[
                {
                  q: "Do you train on my client data?",
                  a: "No. Your proposals are yours. We generate from your inputs per request and store only what you save in your account.",
                },
                {
                  q: "Can I match our brand voice?",
                  a: "Yes — tone and context fields steer the model. You’ll refine in the editor so every line sounds like your firm.",
                },
                {
                  q: "What does versioning include?",
                  a: "Explicit snapshots of proposal content you choose to save, with one-click restore to roll back to a known-good state.",
                },
                {
                  q: "How do share links work?",
                  a: "Each proposal gets a stable read-only URL you can send to stakeholders. They see content only — not your dashboard.",
                },
              ].map((item) => (
                <details
                  key={item.q}
                  className="group rounded-xl border border-zinc-200/80 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <summary className="cursor-pointer list-none font-medium text-zinc-900 dark:text-zinc-50 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-4">
                      {item.q}
                      <span className="text-zinc-400 transition-transform group-open:rotate-180">▼</span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 border-t border-zinc-200/60 bg-white py-20 sm:py-24 dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="mx-auto max-w-[1200px] px-6">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Contact
                </h2>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  Tell us what you’re building
                </p>
                <p className="mt-4 text-zinc-600 dark:text-zinc-400">
                  Questions about rollout, security review, or enterprise procurement — send a note. We read every message.
                </p>
                <dl className="mt-8 space-y-4 text-sm">
                  <div>
                    <dt className="font-medium text-zinc-900 dark:text-zinc-100">Sales & partnerships</dt>
                    <dd className="text-zinc-600 dark:text-zinc-400">hello@proposa.ai</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-zinc-900 dark:text-zinc-100">Response time</dt>
                    <dd className="text-zinc-600 dark:text-zinc-400">Within one business day for most inquiries</dd>
                  </div>
                </dl>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200/80 bg-zinc-950 text-zinc-400 dark:border-zinc-800">
        <div className="mx-auto max-w-[1200px] px-6 py-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link to="/" onClick={logoScrollTop} className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md">
                <p className="text-sm font-semibold text-white">
                  <span className="text-indigo-400">Proposa</span>.ai
                </p>
              </Link>
              <p className="mt-3 text-sm leading-relaxed">
                AI-assisted proposals with structure, versioning, and calm delivery.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Product</p>
              <ul className="mt-4 space-y-2 text-sm">
                {navLinks.slice(0, 4).map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="hover:text-white">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Account</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link to="/login" state={authState} className="hover:text-white">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link to="/signup" state={authState} className="hover:text-white">
                    Sign up
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Legal</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <a href="#" className="hover:text-white">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <p className="mt-12 border-t border-zinc-800 pt-8 text-center text-xs text-zinc-500">
            © {new Date().getFullYear()} Proposa.ai. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [localErr, setLocalErr] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () => submitContact({ name, email, message }),
    onSuccess: () => {
      setName("");
      setEmail("");
      setMessage("");
      setLocalErr(null);
    },
    onError: (e) => setLocalErr(getErrorMessage(e, "Could not send message")),
  });

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/50 sm:p-8">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setLocalErr(null);
          mut.mutate();
        }}
      >
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        <Input
          label="Work email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <Textarea
          label="How can we help?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          hint="Share goals, team size, or security questions."
        />
        {mut.isSuccess && (
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{mut.data.detail}</p>
        )}
        {localErr && <p className="text-sm text-red-600 dark:text-red-400">{localErr}</p>}
        <Button type="submit" className="w-full !py-2.5" disabled={mut.isPending}>
          {mut.isPending ? "Sending…" : "Send message"}
        </Button>
      </form>
    </div>
  );
}
