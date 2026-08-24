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
import cpaasVideo from "../../assets/blog1.mp4";
import React from "react";
import HERO_BG from "../../assets/art1.png";
gsap.registerPlugin(ScrollTrigger);

/* ─── META ───────────────────────────────────────────────────── */
const META = { date: "March 16, 2026", read: "8 min read", category: "Technology" };
const DEK = "The technology behind the messages, calls, and notifications you use every day.";


const HREF = {
  fmi: "https://www.futuremarketinsights.com/reports/communications-platform-as-a-service-cpaas-market",
  uct: "https://www.uctoday.com/unified-communications/the-practical-side-of-cpaas-implementation-overcoming-cpaas-deployment-challenges/",
  et: "https://ciosea.economictimes.indiatimes.com/blog/unleashing-the-potential-of-generative-ai-redefining-real-time-communication-in-cpaas/98966363",
};

const SOURCES = [
  { text: "Future Market Insights — CPaaS Market", href: HREF.fmi },
  { text: "UC Today — Implementation Challenges", href: HREF.uct },
  { text: "Economic Times — AI in CPaaS", href: HREF.et },
];

const TOC = [
  { id: "meet-cpaas", label: "Meet CPaaS" },
  { id: "why-it-matters", label: "Why it matters" },
  { id: "beyond-sms", label: "Beyond SMS" },
  { id: "ai", label: "AI & communication" },
  { id: "challenges", label: "The hard parts" },
  { id: "future", label: "What's next" },
];

/* ─── CHART DATA ─────────────────────────────────────────────── */
const MARKET_DATA = [
  { year: "2026", revenue: 17.2 },
  { year: "2028", revenue: 24.1 },
  { year: "2030", revenue: 33.8 },
  { year: "2032", revenue: 47.4 },
  { year: "2034", revenue: 66.5 },
  { year: "2036", revenue: 87.8 },
];

// "Beyond SMS" — relative message volume by channel, illustrative split
const CHANNEL_MIX = [
  { channel: "SMS", share: 34 },
  { channel: "WhatsApp", share: 27 },
  { channel: "Push", share: 19 },
  { channel: "Email", share: 13 },
  { channel: "Voice", share: 7 },
];

// "AI is making communication smarter" — rules-based vs AI-routed engagement
const ROUTING_COMPARISON = [
  { metric: "Open rate", rules: 41, ai: 68 },
  { metric: "Response rate", rules: 22, ai: 47 },
  { metric: "Opt-outs", rules: 18, ai: 6 },
];

// "Building it isn't always easy" — relative friction reported by implementation teams
const CHALLENGES_DATA = [
  { challenge: "Legacy integration", weight: 82 },
  { challenge: "Data & privacy rules", weight: 74 },
  { challenge: "Delivery reliability", weight: 61 },
  { challenge: "Vendor lock-in", weight: 48 },
];

// "Where is communication heading" — proactive vs reactive messaging share over time
const MESSAGING_SHIFT = [
  { year: "2022", proactive: 18 },
  { year: "2024", proactive: 31 },
  { year: "2026", proactive: 44 },
  { year: "2028", proactive: 58 },
  { year: "2030", proactive: 71 },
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

// Used to shrink the horizontal-bar charts' fixed Y-axis label width
// on narrow viewports — a 140px label column was eating nearly half
// the available plot width on a phone-sized article column.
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

/* ─── FIXED BACK BUTTON ──────────────────────────────────────────
   Apple-style monochromatic pill, frosted white. Lives outside the
   Hero so it's fixed to the viewport for the entire page, not just
   while scrolled through the hero. Top-left with generous margin.
------------------------------------------------------------------ */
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

/* ─── CHART CHROME ───────────────────────────────────────────────
   Shared kicker + caption wrapper so every chart in the article —
   the market-growth one and the four new supporting visuals —
   reads as one consistent system rather than one-off widgets.
------------------------------------------------------------------ */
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

/* ─── CHART: market growth (existing, restyled onto ChartFrame) ── */
function MarketChart({ animate }) {
  return (
    <ChartFrame
      kicker="Market growth, 2026–2036"
      caption={<>Projected revenue, USD billions. Source: <ExtLink href={HREF.fmi}>Future Market Insights</ExtLink>.</>}
    >
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={MARKET_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}B`} width={44} />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{label}</p>
                  <p className="text-neutral-500">${payload[0].value}B revenue</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="revenue" fill="#171717" radius={[3, 3, 0, 0]} maxBarSize={40} isAnimationActive={animate} animationDuration={800} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART: channel mix (Beyond SMS) ───────────────────────────
   Horizontal bars, one per channel — reads left-to-right as a
   ranked share of message volume rather than a generic bar chart.
------------------------------------------------------------------ */
function ChannelMixChart({ animate }) {
  const isMobile = useIsMobile();
  return (
    <ChartFrame kicker="Share of message volume by channel" caption="Illustrative split across a typical consumer app's notification mix.">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={CHANNEL_MIX}
          layout="vertical"
          margin={{ top: 0, right: isMobile ? 16 : 30, left: 8, bottom: 0 }}
          barCategoryGap={14}
        >
          <XAxis type="number" hide domain={[0, 40]} />
          <YAxis
            dataKey="channel"
            type="category"
            tick={{ fontSize: 13, fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            width={isMobile ? 64 : 78}
          />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{payload[0].payload.channel}</p>
                  <p className="text-neutral-500">{payload[0].value}% of volume</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="share" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={animate} animationDuration={700}>
            {CHANNEL_MIX.map((entry, i) => (
              <Cell key={entry.channel} fill={i === 0 ? "#171717" : "#d4d4d4"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART: AI vs rules-based routing ──────────────────────────
   Paired bars per metric so the "AI picks the better channel"
   claim in the surrounding text has a number to point at.
------------------------------------------------------------------ */
function RoutingComparisonChart({ animate }) {
  return (
    <ChartFrame kicker="Rules-based vs. AI-routed messaging" caption="Illustrative engagement outcomes when a system picks the channel automatically.">
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={ROUTING_COMPARISON} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barGap={4} barCategoryGap={28}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="metric" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} width={40} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900 mb-1">{label}</p>
                  <p className="text-neutral-500">Rules-based: {payload.find(p => p.dataKey === "rules")?.value}%</p>
                  <p className="text-neutral-900">AI-routed: {payload.find(p => p.dataKey === "ai")?.value}%</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="rules" fill="#d4d4d4" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={animate} animationDuration={700} name="Rules-based" />
          <Bar dataKey="ai" fill="#171717" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={animate} animationDuration={700} name="AI-routed" />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-5 mt-1">
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#d4d4d4]" /> Rules-based
        </span>
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#171717]" /> AI-routed
        </span>
      </div>
    </ChartFrame>
  );
}

/* ─── CHART: implementation challenges ──────────────────────────
   Same horizontal-bar language as the channel-mix chart so the
   two "ranked list" moments in the article feel like one system.
------------------------------------------------------------------ */
function ChallengesChart({ animate }) {
  const isMobile = useIsMobile();
  return (
    <ChartFrame kicker="Reported friction, by implementation teams" caption={<>Relative weight of common deployment blockers. Source: <ExtLink href={HREF.uct}>UC Today</ExtLink>.</>}>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={CHALLENGES_DATA}
          layout="vertical"
          margin={{ top: 0, right: isMobile ? 12 : 30, left: 8, bottom: 0 }}
          barCategoryGap={16}
        >
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis
            dataKey="challenge"
            type="category"
            tick={{ fontSize: isMobile ? 11.5 : 13, fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            width={isMobile ? 108 : 140}
          />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{payload[0].payload.challenge}</p>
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

/* ─── CHART: proactive vs reactive messaging shift ──────────────
   A soft area chart — the gentlest visual in the set, matching the
   closing section's calmer, forward-looking tone.
------------------------------------------------------------------ */
function MessagingShiftChart({ animate }) {
  return (
    <ChartFrame kicker="Proactive share of messaging, over time" caption="Illustrative trend as systems shift from reacting to anticipating.">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={MESSAGING_SHIFT} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="proactiveFill" x1="0" y1="0" x2="0" y2="1">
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
                  <p className="text-neutral-500">{payload[0].value}% proactive</p>
                </div>
              ) : null
            }
          />
          <Area type="monotone" dataKey="proactive" stroke="#171717" strokeWidth={2} fill="url(#proactiveFill)" isAnimationActive={animate} animationDuration={900} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── HERO ───────────────────────────────────────────────────────
   min-h-screen, content-only, background transparent. The actual
   rotated image + scrim now lives in HeroBackdrop below, which is
   sticky-positioned behind both this section and VideoRevealScene
   so the image visually persists across the scroll from one into
   the other instead of scrolling away with Hero alone.
------------------------------------------------------------------ */
function Hero() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center">
      <div className="relative z-10 max-w-[860px] px-6 text-center flex flex-col items-center">
        <FadeUp delay={0.05}>
          <h1 className="text-[44px] md:text-[76px] font-semibold tracking-tight leading-[1.05] text-white mb-6">
            How Apps Talk
          </h1>
          <p className="text-[18px] md:text-[22px] leading-relaxed text-white/80 mb-8 max-w-[560px] mx-auto">
            {DEK}
          </p>
          <div className="flex items-center justify-center gap-3 text-[13px] text-white/60">
            <span>{META.read}</span>
            <span>·</span>
            <span>3 sources</span>
          </div>
        </FadeUp>
      </div>
    </div>
  );
}

/* ─── HERO BACKDROP (sticky across Hero + VideoRevealScene) ──────
   Same rotated, oversized image and dark scrim that used to live
   inside Hero — now pulled out into its own layer, sticky within
   a wrapper that spans exactly Hero's height plus VideoRevealScene's
   height. It sticks to the top of the viewport as the person scrolls
   through both sections, then releases naturally once the wrapper's
   bottom edge passes, right as the article begins. A second, darker
   scrim (deepenRef) fades in during the video-reveal scroll so the
   backdrop image dims and the growing video frame reads as the
   focal point, per the "dimmed, video is the focus" direction.
------------------------------------------------------------------ */
function HeroBackdrop({ deepenRef }) {
  return (
    <div className="sticky top-0 h-screen w-full overflow-hidden -z-10">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={HERO_BG}
          alt=""
          aria-hidden="true"
          className="
            absolute
            inset-0
            w-full
            h-full
            object-cover
            object-center
            scale-105
            will-change-transform
            select-none
            pointer-events-none
          "
          draggable={false}
        />
      </div>

      {/* Base Overlay */}
      <div className="absolute inset-0 bg-black/55" />

      {/* GSAP Darkening Overlay */}
      <div
        ref={deepenRef}
        className="absolute inset-0 bg-black opacity-0"
      />
    </div>
  );
}

/* ─── VIDEO REVEAL SCENE ─────────────────────────────────────────
   Video opens as a small, rounded frame and grows — pinned to the
   viewport — until it fills the screen edge to edge. A caption
   fades out as it grows; a closing line fades in once it's full
   bleed. Scroll then releases into the article below. Native
   controls are on throughout so the person can pause/seek/mute
   at any point in the scroll animation.

   Takes deepenRef from the parent page: a ref to the darkening
   scrim sitting on HeroBackdrop, one level below in the DOM. This
   component's own background is transparent so that backdrop shows
   through; deepenRef gets folded into the same GSAP timeline as
   the internal overlayRef so the backdrop image dims in step with
   the video frame growing, keeping the video the visual focus.
------------------------------------------------------------------ */
function VideoRevealScene({ deepenRef }) {
  const sceneRef = useRef(null);
  const frameRef = useRef(null);
  const captionRef = useRef(null);
  const closingRef = useRef(null);
  const overlayRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Prevents inline-style bleed if someone resizes their browser
      // across the 768px breakpoint mid-session — without this, GSAP
      // may leave the previous breakpoint's inline width/height/radius
      // on frameRef instead of fully reverting when matchMedia swaps
      // to the other block. Documented gotcha for matchMedia + pin.
      ScrollTrigger.saveStyles(frameRef.current);

      const mm = gsap.matchMedia();

      // Desktop / tablet: frame starts as a wide, landscape-ish card.
      mm.add("(min-width: 768px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top top",
            end: "+=140%",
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
          .fromTo(overlayRef.current, { opacity: 0 }, { opacity: 0.35, ease: "none" }, 0.55)
          .fromTo(closingRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, ease: "none" }, 0.7);

        if (deepenRef?.current) {
          tl.fromTo(deepenRef.current, { opacity: 0 }, { opacity: 0.5, ease: "none" }, 0);
        }
      });

      // Mobile: viewport is taller than wide, so 44vw/38vh (tuned for
      // desktop) would start as an odd narrow sliver. Start wider
      // relative to the frame's own height instead — a small rounded
      // card near the top of the screen — so the grow-to-full-bleed
      // motion reads the same way it does on desktop.
      mm.add("(max-width: 767px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sceneRef.current,
            start: "top top",
            end: "+=140%",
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
          .fromTo(overlayRef.current, { opacity: 0 }, { opacity: 0.35, ease: "none" }, 0.55)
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
            <source src={cpaasVideo} type="video/mp4" />
          </video>
          <div ref={overlayRef} className="absolute inset-0 bg-black opacity-0 pointer-events-none" />
          <p
            ref={closingRef}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 text-white text-[20px] md:text-[28px] font-medium tracking-tight text-center px-6 opacity-0 pointer-events-none"
          >
            Every tap sends a signal.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── TOC (simple) ───────────────────────────────────────────── */
function Sidebar({ active, scrollTo }) {
  return (
    <aside className="hidden lg:block w-40 flex-shrink-0">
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
        <p className="text-[11px] font-medium tracking-widest uppercase text-neutral-400 mb-4">Sources</p>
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
  const [marketRef, marketVisible] = useInView(0.1);
  const [mixRef, mixVisible] = useInView(0.1);
  const [routingRef, routingVisible] = useInView(0.1);
  const [challengesRef, challengesVisible] = useInView(0.1);
  const [shiftRef, shiftVisible] = useInView(0.1);

  return (
    <>
      <FadeUp>
        <P>Every day, your phone talks to you.</P>
        <P>You get an OTP to log in. A delivery app tells you your food is on the way. Your bank sends a payment alert. A meeting invite arrives with a link to join instantly.</P>
        <P>These small interactions have become so normal that we rarely think about how they happen.</P>
        <P>But behind every message, call, and notification is a communication system working in the background.</P>
        <P>Years ago, building these systems was expensive and complicated. Companies had to set up their own messaging infrastructure, connect with telecom providers, and maintain servers that could handle millions of users.</P>
        <P>Today, there's a much easier way.</P>
      </FadeUp>

      <H2 id="meet-cpaas">Meet CPaaS</H2>
      <FadeUp>
        <P>CPaaS stands for <strong className="font-semibold text-neutral-900">Communications Platform as a Service</strong>.</P>
        <P>The name sounds technical, but the idea is simple.</P>
        <P>Instead of building your own communication system, you use one that's already built.</P>
        <P>Think of it like cloud storage.</P>
        <P>Most companies don't build their own data centers anymore. They use services like AWS or Google Cloud because it's faster, cheaper, and more reliable.</P>
        <P>CPaaS works the same way — but for communication.</P>
        <P>Need to send an SMS? Use an API. Need to make a voice call? Use an API. Need WhatsApp messages, video calls, or email notifications? There's an API for those too.</P>
        <P>Instead of spending months building communication tools, developers can add them to an app in just a few days.</P>
      </FadeUp>

      <H2 id="why-it-matters">Why does it matter?</H2>
      <FadeUp>
        <P>Communication has become an expectation.</P>
        <P>When you place an order online, you expect updates. When you transfer money, you expect a confirmation. When your cab is arriving, you want to know exactly where it is.</P>
        <P>If these updates don't arrive, something feels broken — even if the service itself is working perfectly.</P>
      </FadeUp>

      <Quote>Communication is no longer just another feature. It's a core part of the customer experience.</Quote>

      <FadeUp>
        <P>Businesses have realized this too.</P>
        <P>According to <ExtLink href={HREF.fmi}>industry reports</ExtLink>, the CPaaS market is already worth billions of dollars and is expected to grow rapidly over the next decade as more businesses move online.</P>
      </FadeUp>

      <div ref={marketRef}>
        <MarketChart animate={marketVisible} />
      </div>

      <H2 id="beyond-sms">It's much more than SMS</H2>
      <FadeUp>
        <P>When people hear "communication," they often think about text messages.</P>
        <P>Modern apps do much more. A single platform can send SMS, WhatsApp messages, emails, push notifications, voice calls, and even video meeting links.</P>
        <P>Each channel earns its place for a different reason. SMS still reaches the widest audience with the least friction. WhatsApp carries richer, more conversational updates. Push notifications are near-instant but easy to ignore. Email holds the paper trail. Voice steps in when something needs a human tone of urgency.</P>
      </FadeUp>

      <div ref={mixRef}>
        <ChannelMixChart animate={mixVisible} />
      </div>

      <Callout>
        Imagine you've ordered a package. First, a push notification confirms your order. Later, an email arrives with the invoice. On delivery day, the app sends a WhatsApp update. If there's an urgent issue, it can even place an automated phone call — all without anyone manually sending a message.
      </Callout>

      <FadeUp>
        <P>The system decides what to send and when.</P>
      </FadeUp>

      <H2 id="ai">AI is making communication smarter</H2>
      <FadeUp>
        <P>Communication is becoming more intelligent.</P>
        <P>Earlier, apps followed simple rules — "if a payment succeeds, send a message." Today, AI helps systems make better decisions.</P>
        <P>Instead of sending the same notification to everyone, AI can look at how people interact with an app. Maybe one customer always responds to emails. Another usually opens WhatsApp first. Someone else ignores both but always notices push notifications.</P>
        <P>Rather than treating every customer the same, modern systems can choose the best channel automatically.</P>
      </FadeUp>

      <div ref={routingRef}>
        <RoutingComparisonChart animate={routingVisible} />
      </div>

      <FadeUp>
        <P>The result is a better experience with fewer unnecessary messages.</P>
      </FadeUp>

      <H2 id="challenges">Building it isn't always easy</H2>
      <FadeUp>
        <P>Even though communication platforms make development easier, they don't solve every problem.</P>
        <P>Many businesses still rely on older software that wasn't designed to work with modern APIs. Connecting old systems with new ones often takes time.</P>
        <P>Privacy is another challenge. Different countries have different rules about customer communication and data protection. Companies need to make sure they're following those rules while still delivering messages reliably.</P>
      </FadeUp>

      <div ref={challengesRef}>
        <ChallengesChart animate={challengesVisible} />
      </div>

      <FadeUp>
        <P>There's also the question of reliability. People expect important notifications to arrive instantly. A delayed OTP or failed payment alert can quickly become a frustrating customer experience.</P>
        <P>And finally, businesses need flexibility. Depending too heavily on one communication provider can make it difficult to switch later if pricing, features, or reliability change. See <ExtLink href={HREF.uct}>UC Today's breakdown</ExtLink> of these deployment challenges in more depth.</P>
      </FadeUp>

      <H2 id="future">Where is communication heading?</H2>
      <FadeUp>
        <P>The future isn't about sending more messages. It's about sending better ones.</P>
        <P>Instead of reacting to events, communication platforms are becoming smarter about timing, context, and customer preferences.</P>
        <P>Imagine an app that knows the best time to remind you about an appointment. Or a banking app that notices unusual activity and contacts you immediately using the channel you're most likely to see. Or a shopping app that avoids sending unnecessary notifications because it already knows you've completed your purchase.</P>
      </FadeUp>

      <div ref={shiftRef}>
        <MessagingShiftChart animate={shiftVisible} />
      </div>

      <FadeUp>
        <P>That's where communication is heading, as <ExtLink href={HREF.et}>Economic Times CIO SEA</ExtLink> also observes in its coverage of AI-driven platforms.</P>
        <P>Less noise. More relevance.</P>
      </FadeUp>

      <H2 id="conclusion">Final thoughts</H2>
      <FadeUp>
        <P>Communication has quietly become one of the most important parts of modern software.</P>
        <P>Every notification, verification code, delivery update, and video call depends on systems working behind the scenes.</P>
        <P>CPaaS has made it possible for businesses of every size to build these experiences without creating complex infrastructure from scratch.</P>
        <P>And as AI becomes a bigger part of communication, these systems won't just deliver messages — they'll understand when, where, and how people want to receive them.</P>
      </FadeUp>

      <Quote>The best communication isn't the loudest. It's the one that reaches the right person, at the right time, in the right way.</Quote>

      <SourcesSection />
    </>
  );
}

/* ─── PAGE ───────────────────────────────────────────────────── */
export default function CPaaSBlog() {
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const progress = useReadingProgress();
  // Shared with HeroBackdrop's darkening scrim and animated by
  // VideoRevealScene's GSAP timeline — see HeroBackdrop and
  // VideoRevealScene above for how this ties the two sections
  // together into one sticky-background scroll sequence.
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

  // Recalculate pin/scrub math after layout settles (fonts, video metadata, etc.)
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
        {/* Hero + VideoRevealScene share one sticky background: the
            rotated hero image stays in place (via HeroBackdrop's
            `sticky top-0`) through the entire scroll across both
            sections, releasing naturally once this wrapper's bottom
            edge — i.e. the end of VideoRevealScene — passes and the
            article's own light background takes over. */}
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