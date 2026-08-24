import { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import Header from "./header";
import Footer from "./contact";
import {
  ComposedChart, BarChart, Bar, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { ArrowLeft } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React from "react";
import HERO_BG from "../../assets/art3.png";
import BLOG_VIDEO from "../../assets/blog3.mp4";
gsap.registerPlugin(ScrollTrigger);

/* ─── META ───────────────────────────────────────────────────── */
const META = { date: "April 28, 2026", read: "9 min read", category: "Technology · Finance" };
const DEK = "The internet learned how to exchange information. Now it's learning how to exchange value.";


const HREF = {
  x402: "https://www.x402.org/",
  base: "https://docs.base.org/",
  a2a: "https://www.coinbase.com/developer-platform/discover/launches/x402",
};

const SOURCES = [
  { text: "x402.org — Protocol Overview", href: HREF.x402 },
  { text: "Base Documentation", href: HREF.base },
  { text: "Coinbase Developer Platform — x402", href: HREF.a2a },
];

const TOC = [
  { id: "introduction", label: "Introduction" },
  { id: "built-for-info", label: "Built for information" },
  { id: "money-doesnt-move", label: "Money doesn't move" },
  { id: "apis-changed", label: "APIs changed software" },
  { id: "enter-m2m", label: "Enter M2M payments" },
  { id: "why-scale", label: "Why it doesn't scale" },
  { id: "technology", label: "The technology" },
  { id: "blockchain", label: "Why blockchain" },
  { id: "future", label: "A different internet" },
];

/* ─── CHART DATA ─────────────────────────────────────────────── */
const M2M_VOLUME_DATA = [
  { year: "2026", volume: 4.8 },
  { year: "2028", volume: 12.6 },
  { year: "2030", volume: 29.3 },
  { year: "2032", volume: 58.1 },
  { year: "2034", volume: 104.7 },
  { year: "2036", volume: 168.2 },
];

const SPEND_MIX = [
  { category: "Data & APIs", share: 32 },
  { category: "AI inference", share: 27 },
  { category: "Compute", share: 21 },
  { category: "Storage", share: 12 },
  { category: "Other services", share: 8 },
];

const SETUP_COMPARISON = [
  { metric: "Steps to integrate", traditional: 9, x402: 2 },
  { metric: "Time to first payment (days)", traditional: 14, x402: 0.1 },
  { metric: "Manual approvals per week", traditional: 40, x402: 0 },
];

const RAIL_REQUIREMENTS = [
  { requirement: "Always available", weight: 91 },
  { requirement: "Handles tiny amounts", weight: 87 },
  { requirement: "Settles quickly", weight: 79 },
  { requirement: "Works globally", weight: 74 },
  { requirement: "Programmable by default", weight: 68 },
];

const AUTONOMY_SHIFT = [
  { year: "2022", autonomous: 2 },
  { year: "2024", autonomous: 6 },
  { year: "2026", autonomous: 14 },
  { year: "2028", autonomous: 29 },
  { year: "2030", autonomous: 47 },
];

/* ─── PARADIGM SHIFT DATA: today vs x402 world ──────────────────
   Scores are an illustrative 0–100 relative-friction rating for
   each step (how much effort/latency it takes to get paid), not a
   literal metric — same illustrative spirit as SETUP_COMPARISON
   above. Keeps the reference image's five pairs, but gives each
   one an honest magnitude to plot instead of forcing a bar chart
   onto a plain state-to-state relabeling.
------------------------------------------------------------------- */
const PARADIGM_DATA = [
  {
    today: "API Key",
    x402: "Wallet",
    todayScore: 62,
    x402Score: 12,
    detail: "A key is issued once, tied to a plan, and revoked manually. A wallet holds funds and signs each request itself — no provisioning step.",
  },
  {
    today: "Subscription",
    x402: "Pay-per-request",
    todayScore: 78,
    x402Score: 12,
    detail: "Subscriptions lock in a tier whether you use it or not. Pay-per-request charges only for what's actually consumed, priced at the call.",
  },
  {
    today: "Invoice",
    x402: "Instant Settlement",
    todayScore: 85,
    x402Score: 12,
    detail: "Invoices net-30 through AP systems. Settlement completes inside the same request-response cycle, before the caller moves on.",
  },
  {
    today: "Manual Billing",
    x402: "Programmatic Payment",
    todayScore: 70,
    x402Score: 12,
    detail: "Manual billing routes through finance tooling and reconciliation. A programmatic payment is a function call the software makes itself.",
  },
  {
    today: "Human Approval",
    x402: "Agent Decision",
    todayScore: 65,
    x402Score: 18,
    detail: "Approval queues wait on a person's attention. An agent evaluates the price against its budget and decides in-line, no queue.",
  },
];

/* ─── HOOKS ──────────────────────────────────────────────────── */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function useReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const pct = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setProgress(Math.min(100, Math.max(0, pct)));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);
  return progress;
}

function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);
  return isMobile;
}

function useCountUp(target, trigger, active, duration = 700) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) { setValue(0); return; }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `trigger` (activeIndex) is intentionally in deps so re-clicking
    // the same or a different row always replays the count-up
  }, [target, trigger, active, duration]);
  return value;
}

/* ─── FADE UP ────────────────────────────────────────────────── */
function FadeUp({ children, delay = 0, className = "" }) {
  const [ref, visible] = useInView(0.08);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── FIXED BACK BUTTON ──────────────────────────────────────── */
function BackButton() {
  return (
    <a
      href="/blogs"
      className="fixed top-6 left-6 md:top-8 md:left-8 z-[100] inline-flex items-center gap-1.5
               p-4 rounded-full no-underline
                 bg-white/90 backdrop-blur-md
                 shadow-[0_2px_10px_rgba(0,0,0,0.12)]
                 text-neutral-800 text-[13px] font-medium
                 hover:bg-white hover:shadow-[0_4px_14px_rgba(0,0,0,0.16)]
                 active:scale-[0.97]
                 transition-all duration-200"
    >
      <ArrowLeft size={20} strokeWidth={2} />
    </a>
  );
}

/* ─── BASIC ELEMENTS ─────────────────────────────────────────── */
function ExtLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-neutral-900 no-underline border-b border-neutral-400 hover:border-neutral-900 transition-colors"
    >
      {children}
    </a>
  );
}

function P({ children }) {
  return <p className="text-[17.5px] leading-[1.85] text-neutral-700 mb-6">{children}</p>;
}

function H2({ id, children }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-[27px] md:text-[32px] font-semibold tracking-tight text-neutral-900 mt-20 mb-6">
      {children}
    </h2>
  );
}

function Quote({ children }) {
  return (
    <FadeUp>
      <blockquote className="my-12 max-w-[560px] border-l-2 border-neutral-900 pl-6">
        <p className="text-[21px] md:text-[23px] leading-snug tracking-tight text-neutral-900">{children}</p>
      </blockquote>
    </FadeUp>
  );
}

function Callout({ children }) {
  return (
    <FadeUp>
      <div className="my-9 p-6 max-w-[600px] bg-neutral-100 rounded-xl">
        <p className="text-[15.5px] leading-relaxed text-neutral-600">{children}</p>
      </div>
    </FadeUp>
  );
}

/* ─── CHART CHROME ───────────────────────────────────────────── */
function ChartFrame({ kicker, caption, children }) {
  return (
    <FadeUp>
      <div className="my-12">
        <p className="text-[11px] font-medium tracking-widest uppercase text-neutral-400 mb-5">
          {kicker}
        </p>
        {children}
        {caption && <p className="text-[13px] text-neutral-400 mt-3">{caption}</p>}
      </div>
    </FadeUp>
  );
}

const CHART_TOOLTIP_STYLE = "bg-white border border-neutral-200 rounded-lg px-3 py-2 text-xs shadow-sm";

/* ─── CHART 1: machine-initiated payment volume ─────────────── */
function VolumeChart({ animate }) {
  return (
    <ChartFrame
      kicker="Machine-initiated payment volume, 2026–2036"
      caption="Illustrative projection, USD billions. For directional context only."
    >
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={M2M_VOLUME_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}B`} width={44} />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{label}</p>
                  <p className="text-neutral-500">${payload[0].value}B in machine-initiated volume</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="volume" fill="#171717" radius={[3, 3, 0, 0]} maxBarSize={40} isAnimationActive={animate} animationDuration={800} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART 2: where agent spend goes ───────────────────────── */
function SpendMixChart({ animate }) {
  const isMobile = useIsMobile();
  return (
    <ChartFrame kicker="Where agent spend goes" caption="Illustrative split of a typical AI agent's per-request spend.">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={SPEND_MIX}
          layout="vertical"
          margin={{ top: 0, right: isMobile ? 16 : 30, left: 8, bottom: 0 }}
          barCategoryGap={14}
        >
          <XAxis type="number" hide domain={[0, 36]} />
          <YAxis
            dataKey="category"
            type="category"
            tick={{ fontSize: 13, fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            width={isMobile ? 84 : 100}
          />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{payload[0].payload.category}</p>
                  <p className="text-neutral-500">{payload[0].value}% of spend</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="share" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={animate} animationDuration={700}>
            {SPEND_MIX.map((entry, i) => (
              <Cell key={entry.category} fill={i === 0 ? "#171717" : "#d4d4d4"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART 3: traditional integration vs x402 ──────────────── */
function SetupComparisonChart({ animate }) {
  return (
    <ChartFrame kicker="Getting paid: traditional vs. x402" caption="Illustrative friction of enabling paid API access, per approach.">
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={SETUP_COMPARISON} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barGap={4} barCategoryGap={28}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="metric" tick={{ fontSize: 11, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} width={30} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900 mb-1">{label}</p>
                  <p className="text-neutral-500">Traditional: {payload.find(p => p.dataKey === "traditional")?.value}</p>
                  <p className="text-neutral-900">x402: {payload.find(p => p.dataKey === "x402")?.value}</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="traditional" fill="#d4d4d4" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={animate} animationDuration={700} name="Traditional" />
          <Bar dataKey="x402" fill="#171717" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={animate} animationDuration={700} name="x402" />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-5 mt-1">
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#d4d4d4]" /> Traditional integration
        </span>
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#171717]" /> x402
        </span>
      </div>
    </ChartFrame>
  );
}

/* ─── CHART 4: what machines need from a rail ───────────────── */
function RailRequirementsChart({ animate }) {
  const isMobile = useIsMobile();
  return (
    <ChartFrame kicker="What machines need from a payment rail" caption="Illustrative weighting of requirements for autonomous, high-frequency payments.">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={RAIL_REQUIREMENTS}
          layout="vertical"
          margin={{ top: 0, right: isMobile ? 12 : 30, left: 8, bottom: 0 }}
          barCategoryGap={16}
        >
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis
            dataKey="requirement"
            type="category"
            tick={{ fontSize: isMobile ? 11.5 : 13, fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            width={isMobile ? 118 : 150}
          />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{payload[0].payload.requirement}</p>
                  <p className="text-neutral-500">{payload[0].value}/100 relative weight</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="weight" fill="#171717" radius={[0, 4, 4, 0]} maxBarSize={20} isAnimationActive={animate} animationDuration={700} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART 5: shift toward autonomous initiation ───────────── */
function AutonomyShiftChart({ animate }) {
  return (
    <ChartFrame kicker="Share of payments initiated autonomously, over time" caption="Illustrative trend as software increasingly pays without a human in the loop.">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={AUTONOMY_SHIFT} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="autonomyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#171717" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#171717" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} width={40} />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{label}</p>
                  <p className="text-neutral-500">{payload[0].value}% autonomous</p>
                </div>
              ) : null
            }
          />
          <Area type="monotone" dataKey="autonomous" stroke="#171717" strokeWidth={2} fill="url(#autonomyFill)" isAnimationActive={animate} animationDuration={900} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── FRICTION BAR: single animated row inside the paradigm shift chart ─── */
function FrictionBar({ label, score, tone, trigger, active }) {
  const animated = useCountUp(score, trigger, active);
  const isDark = tone === "dark";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] font-medium tracking-wide uppercase text-neutral-400">{label}</span>
        <span className={`text-[15px] font-semibold tabular-nums ${isDark ? "text-neutral-900" : "text-neutral-400"}`}>
          {Math.round(animated)}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-neutral-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${isDark ? "bg-neutral-900" : "bg-neutral-300"}`}
          style={{ width: `${animated}%`, transition: "width 0.05s linear" }}
        />
      </div>
    </div>
  );
}

/* ─── DETAIL FADE: dependency-free crossfade for the active row's copy ─── */
function DetailFade({ text, triggerKey }) {
  const [opacity, setOpacity] = useState(0);
  useEffect(() => {
    setOpacity(0);
    const t = setTimeout(() => setOpacity(1), 20);
    return () => clearTimeout(t);
  }, [triggerKey]);
  return (
    <p
      className="text-[14px] leading-relaxed text-neutral-500"
      style={{ opacity, transform: opacity ? "translateY(0)" : "translateY(4px)", transition: "opacity 0.35s ease, transform 0.35s ease" }}
    >
      {text}
    </p>
  );
}

/* ─── PARADIGM SHIFT: interactive today vs x402 comparison ─────
   Left: clickable row list (the five pairs from the reference image).
   Right: horizontal friction-score chart that re-renders for the
   active row, animating between "Today" and "x402 World" values.
   Score = relative effort/friction to complete that step (0–100,
   illustrative, same spirit as SETUP_COMPARISON).
------------------------------------------------------------------ */
function ParadigmShiftInteractive() {
  const [wrapRef, visible] = useInView(0.15);
  const [activeIndex, setActiveIndex] = useState(0);
  const active = PARADIGM_DATA[activeIndex];

  return (
    <FadeUp>
      <div ref={wrapRef} className="my-14">
        <p className="text-[11px] font-medium tracking-widest uppercase text-neutral-400 mb-5">
          The paradigm shift
        </p>

        <div className="rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="grid md:grid-cols-[1fr_1.15fr]">
            {/* left: selectable row list */}
            <div className="bg-neutral-50 md:border-r border-neutral-200">
              {PARADIGM_DATA.map((row, i) => {
                const isActive = i === activeIndex;
                return (
                  <button
                    key={row.today}
                    onClick={() => setActiveIndex(i)}
                    aria-pressed={isActive}
                    className={`w-full text-left px-6 py-5 flex items-center justify-between gap-4 transition-colors border-b border-neutral-200 last:border-b-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-inset
                      ${isActive ? "bg-white" : "hover:bg-neutral-100/70"}`}
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className={`text-[15px] transition-colors ${isActive ? "text-neutral-900 font-medium" : "text-neutral-500"}`}>
                        {row.today}
                      </span>
                      <span className={`text-[13px] transition-colors ${isActive ? "text-neutral-500" : "text-neutral-400"}`}>
                        → {row.x402}
                      </span>
                    </span>
                    <span
                      className={`flex-shrink-0 w-2 h-2 rounded-full transition-all ${
                        isActive ? "bg-neutral-900 scale-100" : "bg-neutral-300 scale-75"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* right: friction comparison for active row */}
            <div className="p-6 md:p-8 flex flex-col justify-between gap-8 bg-white">
              <div className="flex flex-col gap-5">
                <FrictionBar label="Today" score={active.todayScore} tone="light" trigger={activeIndex} active={visible} />
                <FrictionBar label="x402 World" score={active.x402Score} tone="dark" trigger={activeIndex} active={visible} />
              </div>
              <DetailFade text={active.detail} triggerKey={activeIndex} />
            </div>
          </div>
        </div>

        <p className="text-[13px] text-neutral-400 mt-3">
          Illustrative relative friction score (0–100) to complete each step, today vs. an x402-native flow. Click a row to compare.
        </p>
      </div>
    </FadeUp>
  );
}

/* ─── HERO (content only — background lives in HeroBackdrop below) ───
   Mirrors the churn page's structure exactly: this section has a
   transparent background, min-h-screen, and just holds the title
   copy. The actual image + scrim is a sibling layer positioned via
   sticky + negative margin so it never depends on -z-10 stacking,
   which is what was swallowing the image before.
------------------------------------------------------------------- */
function Hero() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center">
      <div className="relative z-10 max-w-[860px] px-6 text-center flex flex-col items-center">
        <FadeUp delay={0.05}>
          <h1 className="text-[38px] md:text-[68px] font-semibold tracking-tight leading-[1.08] text-white mb-6">
            The Rise of Machine-to-Machine Payments
          </h1>
          <p className="text-[18px] md:text-[22px] leading-relaxed text-white/80 mb-8 max-w-[600px] mx-auto">
            {DEK}
          </p>
          <div className="flex items-center justify-center gap-3 text-[13px] text-white/60">
            <span>{META.date}</span>
            <span>·</span>
            <span>{META.read}</span>
          </div>
        </FadeUp>
      </div>
    </div>
  );
}

/* ─── HERO BACKDROP (sticky across Hero + VideoRevealScene) ───────
   Same technique as the churn page: sticky top-0 h-screen layer
   sitting *before* the content in DOM order (not behind it via
   negative z-index), with the content wrapper pulled up on top of
   it using `-mt-[100vh]`. This is what actually renders reliably —
   the previous -z-10 approach was getting clipped by the stacking
   context of the outer `bg-[#F7F5F2]` wrapper. Left untouched by
   the image → video swap below; this still shows the static hero
   image as the persistent scroll backdrop.
------------------------------------------------------------------- */
function HeroBackdrop({ deepenRef }) {
  return (
    <div className="sticky top-0 h-screen w-full overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
   <img src={HERO_BG} alt="" className="w-full h-full object-cover block" />
        
      </div>
      {/* base scrim */}
      <div className="absolute inset-0 bg-black/60" />
      {/* deepening scrim — fades in as VideoRevealScene's pin animation runs */}
      <div ref={deepenRef} className="absolute inset-0 bg-black opacity-0" />
    </div>
  );
}

/* ─── VIDEO REVEAL SCENE ─────────────────────────────────────────
   Ported from the churn article's VideoRevealScene (previously this
   article used a static-image ImageRevealScene instead). Same
   GSAP-pinned "grow to full bleed" mechanic — a small rounded frame
   of blog3.mp4 expands to fill the viewport while a caption fades
   out and a closing line fades in — then releases into the TOC and
   article below. Native controls stay on throughout so the person
   can pause, seek, or mute at any point in the scroll animation.

   Note ported as-is from the churn source: captionRef is declared
   and referenced in the timeline below but — same as in the churn
   article — isn't attached to any element in the JSX beneath. GSAP
   silently no-ops a tween on a null target, so this has no visual
   effect; flagging it here since it's inherited, not introduced.
------------------------------------------------------------------- */
function VideoRevealScene({ deepenRef }) {
  const sceneRef = useRef(null);
  const frameRef = useRef(null);
  const captionRef = useRef(null);
  const closingRef = useRef(null);
  const overlayRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.saveStyles(frameRef.current);

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top top",
            end: "+=120%",
            scrub: 0.7,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          frameRef.current,
          { width: "44vw", height: "38vh", borderRadius: 22 },
          { width: "100vw", height: "100vh", borderRadius: 0, ease: "none" },
          0
        )
          .fromTo(captionRef.current, { opacity: 1, y: 0 }, { opacity: 0, y: -12, ease: "none" }, 0)
          .fromTo(overlayRef.current, { opacity: 0 }, { opacity: 0.4, ease: "none" }, 0.55)
          .fromTo(closingRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, ease: "none" }, 0.7);

        if (deepenRef?.current) {
          tl.fromTo(deepenRef.current, { opacity: 0 }, { opacity: 0.5, ease: "none" }, 0);
        }
      });

      mm.add("(max-width: 767px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top top",
            end: "+=120%",
            scrub: 0.7,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          frameRef.current,
          { width: "78vw", height: "26vh", borderRadius: 18 },
          { width: "100vw", height: "100vh", borderRadius: 0, ease: "none" },
          0
        )
          .fromTo(captionRef.current, { opacity: 1, y: 0 }, { opacity: 0, y: -12, ease: "none" }, 0)
          .fromTo(overlayRef.current, { opacity: 0 }, { opacity: 0.4, ease: "none" }, 0.55)
          .fromTo(closingRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, ease: "none" }, 0.7);

        if (deepenRef?.current) {
          tl.fromTo(deepenRef.current, { opacity: 0 }, { opacity: 0.5, ease: "none" }, 0);
        }
      });

      return () => mm.revert();
    }, sceneRef);

    return () => ctx.revert();
  }, [deepenRef]);

  return (
    <section ref={sceneRef} className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={frameRef} className="relative overflow-hidden shadow-2xl">
          <video
            className="w-full h-full object-cover block"
            muted
            loop
            playsInline
            controls
            preload="auto"
          >
            <source src={BLOG_VIDEO} type="video/mp4" />
          </video>
          <div ref={overlayRef} className="absolute inset-0 bg-black opacity-0 pointer-events-none" />
          <p
            ref={closingRef}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 text-white text-[20px] md:text-[28px] font-medium tracking-tight text-center px-6 opacity-0 pointer-events-none"
          >
            Software is about to start paying software.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── TOC ────────────────────────────────────────────────────── */
function Sidebar({ active, scrollTo }) {
  return (
    <aside className="hidden lg:block w-44 flex-shrink-0">
      <div className="sticky top-20">
        <p className="text-[11px] font-medium tracking-widest uppercase text-neutral-400 mb-4">Contents</p>
        <nav className="flex flex-col gap-2.5">
          {TOC.map((s, i) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={`text-left text-[13px] transition-colors ${
                active === i ? "text-neutral-900 font-medium" : "text-neutral-400 hover:text-neutral-600"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}

/* ─── SOURCES ────────────────────────────────────────────────── */
function SourcesSection() {
  return (
    <FadeUp>
      <div className="mt-16 pt-8 border-t border-neutral-200">
        <p className="text-[11px] font-medium tracking-widest uppercase text-neutral-400 mb-4">Further reading</p>
        <ul className="flex flex-col gap-2">
          {SOURCES.map((s, i) => (
            <li key={i} className="text-[13px] text-neutral-500">
              <ExtLink href={s.href}>{s.text}</ExtLink>
            </li>
          ))}
        </ul>
      </div>
    </FadeUp>
  );
}

/* ─── ARTICLE ────────────────────────────────────────────────── */
function Article() {
  const [volRef, volVisible] = useInView(0.1);
  const [mixRef, mixVisible] = useInView(0.1);
  const [setupRef, setupVisible] = useInView(0.1);
  const [railRef, railVisible] = useInView(0.1);
  const [shiftRef, shiftVisible] = useInView(0.1);

  return (
    <>
      <FadeUp>
        <div id="introduction" className="scroll-mt-24" />
        <P>Every second, billions of conversations happen across the internet.</P>
        <P>Your phone checks for new emails. A weather app requests the latest forecast. A streaming service loads the next episode. An AI assistant searches for information.</P>
        <P>None of these systems know who built the other. They simply communicate.</P>
        <P>For decades, we've taught computers how to exchange information — HTTP, APIs, cloud computing. The internet became incredibly good at moving data from one machine to another.</P>
        <P>But something changes the moment money enters the conversation. Computers stop talking to each other. Humans step in. Accounts need to be created. Subscriptions need to be purchased. Invoices need to be approved. Credit cards need to be entered.</P>
        <P>The internet can exchange almost anything instantly — except value. As software becomes more autonomous, that limitation is becoming impossible to ignore.</P>
      </FadeUp>

      <H2 id="built-for-info">The internet was built to share information</H2>
      <FadeUp>
        <P>Imagine you open your favorite website. Your browser sends a request. The server responds. The page appears. The entire conversation happens in milliseconds — whether the website is in Mumbai, London, or San Francisco.</P>
        <P>The protocol is universal. Every browser understands it. Every server speaks it. This simple agreement transformed the internet into a global platform.</P>
        <P>The same idea powers APIs. One application asks another for information. The other responds. No contracts, no emails, no paperwork — just standardized communication.</P>
      </FadeUp>

      <Quote>We standardized how computers communicate. We never standardized how they pay.</Quote>

      <H2 id="money-doesnt-move">Information moves freely. Money doesn't.</H2>
      <FadeUp>
        <P>Imagine an AI travel assistant planning your vacation. To find the best itinerary, it might need live flight prices, hotel availability, weather forecasts, currency exchange rates, public transport schedules, and restaurant recommendations.</P>
        <P>Each service is owned by a different company. Each may charge for access. Today, the AI can't simply pay for what it needs — someone has to create accounts, manage subscriptions, generate API keys, monitor invoices, and handle billing.</P>
        <P>That process works because humans sit between the software and the payment. But AI changes that assumption.</P>
      </FadeUp>

      <Callout>
        Imagine if every website required you to sign a contract before loading a single webpage. That's surprisingly close to how many APIs still handle payments today.
      </Callout>

      <H2 id="apis-changed">APIs changed software</H2>
      <FadeUp>
        <P>Twenty years ago, developers built almost everything themselves — authentication, maps, payments, messaging, video, search. Then APIs arrived. Instead of rebuilding these services, developers simply connected them together.</P>
        <P>Software became modular. Businesses moved faster. Entire industries emerged because one application could instantly use another.</P>
        <P>Now AI is creating another shift. Applications are no longer just serving people — they're increasingly working with other applications. Software is becoming software's customer. And customers need a way to pay.</P>
      </FadeUp>

      <H2 id="enter-m2m">Enter machine-to-machine payments</H2>
      <FadeUp>
        <P>Machine-to-machine payments are exactly what they sound like. Software paying software. Automatically. Without waiting for human approval, monthly invoices, prepaid credits, or someone clicking a "Buy Now" button.</P>
        <P>Imagine an AI assistant requesting premium market data. Instead of failing because no subscription exists, it simply pays a few cents for that request and immediately continues its work.</P>
        <P>The transaction becomes part of the conversation itself. Just as computers exchange information today, they can begin exchanging value.</P>
      </FadeUp>

      <ParadigmShiftInteractive />

      <div ref={volRef}>
        <VolumeChart animate={volVisible} />
      </div>

      <H2 id="why-scale">Why existing payments don't scale</H2>
      <FadeUp>
        <P>Traditional payment systems were designed for people. People make purchases occasionally. Machines don't.</P>
        <P>An AI agent might make thousands of small purchasing decisions every hour — buying weather forecasts, purchasing translation services, accessing mapping APIs, retrieving financial data, running specialized AI models.</P>
        <P>Most of these transactions may cost only fractions of a cent. No human wants to approve millions of tiny purchases every day. Software needs a different model.</P>
      </FadeUp>

      <div ref={mixRef}>
        <SpendMixChart animate={mixVisible} />
      </div>

      <Quote>The future isn't about bigger payments. It's about billions of smaller ones.</Quote>

      <H2 id="technology">The technology making it possible</H2>
      <FadeUp>
        <P>To support machine-to-machine payments, the internet needs something similar to what HTTP did for communication — an open way for software to understand: "This resource costs money." "This payment has been completed." "You may continue."</P>
        <P>This is where emerging protocols like <ExtLink href={HREF.x402}>x402</ExtLink> become important. Instead of building a custom payment system for every API, x402 extends the familiar language of the web so payment becomes part of the request itself.</P>
        <P>A service can respond that payment is required. The client completes the payment automatically. The request continues. No dashboards, no invoices, no manual approval — just software interacting with software.</P>
        <P>The protocol isn't trying to replace the internet. It's trying to complete it.</P>
      </FadeUp>

      <div ref={setupRef}>
        <SetupComparisonChart animate={setupVisible} />
      </div>

      <H2 id="blockchain">Why blockchain becomes useful</H2>
      <FadeUp>
        <P>When people hear blockchain, they often think about cryptocurrencies. But machine-to-machine payments highlight a different use case.</P>
        <P>Machines need payment networks that are global, programmable, always available, capable of handling extremely small transactions, and able to settle quickly. Modern blockchain networks, including infrastructure like <ExtLink href={HREF.base}>Base</ExtLink>, provide many of these characteristics.</P>
        <P>The blockchain isn't the experience users interact with. It's the infrastructure that allows software to exchange value without relying on traditional banking workflows for every tiny transaction.</P>
        <P>Just as cloud infrastructure quietly powers today's applications, programmable payment networks may quietly power tomorrow's autonomous software.</P>
      </FadeUp>

      <div ref={railRef}>
        <RailRequirementsChart animate={railVisible} />
      </div>

      <H2 id="future">A different internet</H2>
      <FadeUp>
        <P>The internet transformed when information became programmable. Machine-to-machine payments could do the same for value.</P>
        <P>Instead of purchasing monthly subscriptions, software may buy exactly what it needs. Instead of maintaining unused API credits, applications could pay per request. Instead of treating payments as something outside the internet, they become part of the conversation itself.</P>
        <P>This isn't just about making transactions faster. It's about giving autonomous software the ability to participate in digital economies on its own.</P>
      </FadeUp>

      <div ref={shiftRef}>
        <AutonomyShiftChart animate={shiftVisible} />
      </div>

      <FadeUp>
        <P>The internet has always been a network for exchanging information. The next chapter may be about something much bigger — teaching software how to exchange value.</P>
        <P>As AI agents become more capable, the ability for machines to discover services, negotiate access, and pay each other automatically will become as important as the protocols that allow them to communicate today.</P>
        <P>Machine-to-machine payments won't replace the internet we know. They'll extend it.</P>
      </FadeUp>

      <Quote>Just as APIs transformed how software shares information, machine-to-machine payments could transform how software buys, sells, and collaborates in an increasingly autonomous world.</Quote>

      <SourcesSection />
    </>
  );
}

/* ─── PAGE ───────────────────────────────────────────────────── */
export default function M2MPaymentsBlog() {
  const [active, setActive] = useState(0);
  const progress = useReadingProgress();
  const deepenScrimRef = useRef(null);

  const nav = useMemo(() => [
    { label: "Gap", href: "/#problem" },
    { label: "Solution", href: "/#solution" },
    { label: "Values", href: "/#values" },
    { label: "Kynos", href: "/#kynos" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ], []);

  useEffect(() => {
    const handler = () => {
      TOC.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.45 && rect.bottom > 0) setActive(i);
      });
    };
    window.addEventListener("scroll", handler, { passive: true });
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const t = setTimeout(refresh, 300);
    return () => {
      window.removeEventListener("load", refresh);
      clearTimeout(t);
    };
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <div className="fixed top-0 left-0 h-[2px] bg-neutral-900 z-[9999] transition-all duration-100" style={{ width: `${progress}%` }} />

      <BackButton />

      <div className="bg-[#F7F5F2] min-h-screen text-neutral-900">
        <div className="relative z-0">
          <HeroBackdrop deepenRef={deepenScrimRef} />
          <div className="relative z-10 -mt-[100vh]">
            <Hero />
            <VideoRevealScene deepenRef={deepenScrimRef} />
          </div>
        </div>

        <div className="max-w-[1120px] mx-auto px-6">
          <div className="flex gap-14">
            <Sidebar active={active} scrollTo={scrollTo} />
            <main className="flex-1 min-w-0 max-w-[700px] pb-24 pt-16">
              <Article />
            </main>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}