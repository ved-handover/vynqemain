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
import cpaasVideo from "../../assets/blog2.mp4";
import React from "react";
import HERO_BG from "../../assets/art2.png";
gsap.registerPlugin(ScrollTrigger);

/* ─── META ───────────────────────────────────────────────────── */
const META = { date: "March 16, 2026", read: "7 min read", category: "Customer Success" };
const DEK = "Why customers stop using a product—and what businesses can do before it's too late.";


const TOC = [
  { id: "early-signals", label: "Early signals" },
  { id: "first-90-days", label: "First 90 days" },
  { id: "onboarding", label: "Onboarding" },
  { id: "activation", label: "Activation" },
  { id: "segments", label: "Segments" },
  { id: "pricing", label: "Pricing" },
  { id: "proactive", label: "Proactive support" },
  { id: "data", label: "Better data" },
];

/* ─── CHART DATA ─────────────────────────────────────────────── */
// "Churn starts long before renewal" — activity trend in the weeks leading up to cancellation
const ENGAGEMENT_DECLINE = [
  { week: "12 wks out", activity: 92 },
  { week: "9 wks out", activity: 78 },
  { week: "6 wks out", activity: 61 },
  { week: "3 wks out", activity: 38 },
  { week: "Cancel", activity: 14 },
];

// "Looking at averages can hide problems" — blended churn rate vs segment-level churn rate
const SEGMENT_CHURN = [
  { segment: "Overall (blended)", rate: 8 },
  { segment: "Enterprise", rate: 3 },
  { segment: "Mid-market", rate: 11 },
  { segment: "SMB", rate: 22 },
];

// "Activation is more than logging in" — fast vs slow activation cohorts
const ACTIVATION_COMPARISON = [
  { metric: "12-mo retention", slow: 54, fast: 87 },
  { metric: "Expansion rate", slow: 12, fast: 34 },
  { metric: "Feature adoption", slow: 31, fast: 68 },
];

// "Pricing can push customers away" — relative weight of common pricing complaints
const PRICING_FRICTION = [
  { issue: "Unexpected charges", weight: 79 },
  { issue: "Hidden usage limits", weight: 68 },
  { issue: "Surprise seat upgrades", weight: 55 },
  { issue: "Sudden usage spikes", weight: 47 },
];

// "Don't wait until customers are unhappy" — share of at-risk accounts caught before they complain
const PROACTIVE_SHIFT = [
  { quarter: "Q1", proactive: 22 },
  { quarter: "Q2", proactive: 31 },
  { quarter: "Q3", proactive: 44 },
  { quarter: "Q4", proactive: 58 },
  { quarter: "Q5", proactive: 69 },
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
   Shared kicker + caption wrapper so every chart in the article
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

/* ─── CHART: engagement decline before cancellation ─────────────
   Simple bar, same silhouette as the article's original market
   chart — here tracking activity index in the weeks before churn.
------------------------------------------------------------------ */
function EngagementDeclineChart({ animate }) {
  return (
    <ChartFrame
      kicker="Product activity before cancellation"
      caption="Illustrative login and usage trend in the weeks leading up to churn."
    >
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={ENGAGEMENT_DECLINE} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}`} width={36} />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{label}</p>
                  <p className="text-neutral-500">Activity index: {payload[0].value}</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="activity" fill="#171717" radius={[3, 3, 0, 0]} maxBarSize={40} isAnimationActive={animate} animationDuration={800} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART: segment-level churn (Looking at averages) ──────────
   Horizontal bars — the blended rate next to each segment so the
   "averages hide problems" claim has a number to point at.
------------------------------------------------------------------ */
function SegmentChurnChart({ animate }) {
  const isMobile = useIsMobile();
  return (
    <ChartFrame kicker="Churn rate by customer segment" caption="A blended average can mask how differently segments actually behave (illustrative).">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={SEGMENT_CHURN}
          layout="vertical"
          margin={{ top: 0, right: isMobile ? 16 : 30, left: 8, bottom: 0 }}
          barCategoryGap={14}
        >
          <XAxis type="number" hide domain={[0, 25]} />
          <YAxis
            dataKey="segment"
            type="category"
            tick={{ fontSize: 13, fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            width={isMobile ? 96 : 118}
          />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{payload[0].payload.segment}</p>
                  <p className="text-neutral-500">{payload[0].value}% churn</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="rate" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={animate} animationDuration={700}>
            {SEGMENT_CHURN.map((entry) => (
              <Cell key={entry.segment} fill={entry.segment.startsWith("Overall") ? "#171717" : "#d4d4d4"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

/* ─── CHART: fast vs slow activation cohorts ─────────────────────
   Paired bars per metric so the "reach the aha moment sooner"
   claim in the surrounding text has a number to point at.
------------------------------------------------------------------ */
function ActivationComparisonChart({ animate }) {
  return (
    <ChartFrame kicker="Fast vs. slow activation cohorts" caption="Illustrative outcomes based on time to a customer's first meaningful success.">
      <ResponsiveContainer width="100%" height={230}>
        <BarChart data={ACTIVATION_COMPARISON} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barGap={4} barCategoryGap={28}>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="metric" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} width={40} />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900 mb-1">{label}</p>
                  <p className="text-neutral-500">Slow to activate: {payload.find(p => p.dataKey === "slow")?.value}%</p>
                  <p className="text-neutral-900">Fast to activate: {payload.find(p => p.dataKey === "fast")?.value}%</p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="slow" fill="#d4d4d4" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={animate} animationDuration={700} name="Slow to activate" />
          <Bar dataKey="fast" fill="#171717" radius={[3, 3, 0, 0]} maxBarSize={26} isAnimationActive={animate} animationDuration={700} name="Fast to activate" />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-5 mt-1">
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#d4d4d4]" /> Slow to activate
        </span>
        <span className="flex items-center gap-1.5 text-[12px] text-neutral-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#171717]" /> Fast to activate
        </span>
      </div>
    </ChartFrame>
  );
}

/* ─── CHART: pricing friction ─────────────────────────────────────
   Same horizontal-bar language as the segment chart so the two
   "ranked list" moments in the article feel like one system.
------------------------------------------------------------------ */
function PricingFrictionChart({ animate }) {
  const isMobile = useIsMobile();
  return (
    <ChartFrame kicker="Reported causes of pricing distrust" caption="Relative weight of common pricing complaints (illustrative).">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={PRICING_FRICTION}
          layout="vertical"
          margin={{ top: 0, right: isMobile ? 12 : 30, left: 8, bottom: 0 }}
          barCategoryGap={16}
        >
          <XAxis type="number" hide domain={[0, 100]} />
          <YAxis
            dataKey="issue"
            type="category"
            tick={{ fontSize: isMobile ? 11.5 : 13, fill: "#525252" }}
            axisLine={false}
            tickLine={false}
            width={isMobile ? 116 : 150}
          />
          <Tooltip
            cursor={{ fill: "rgba(0,0,0,0.03)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{payload[0].payload.issue}</p>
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

/* ─── CHART: proactive vs reactive support shift ─────────────────
   A soft area chart — the gentlest visual in the set, matching the
   "don't wait for complaints" section's calmer, forward-looking tone.
------------------------------------------------------------------ */
function ProactiveShiftChart({ animate }) {
  return (
    <ChartFrame kicker="Share of at-risk accounts caught early" caption="Illustrative trend as teams shift from reacting to complaints to watching for signals.">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={PROACTIVE_SHIFT} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="proactiveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#171717" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#171717" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
          <XAxis dataKey="quarter" tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#a3a3a3" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} width={40} />
          <Tooltip
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className={CHART_TOOLTIP_STYLE}>
                  <p className="font-semibold text-neutral-900">{label}</p>
                  <p className="text-neutral-500">{payload[0].value}% caught proactively</p>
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
            Why Customers Leave
          </h1>
          <p className="text-[18px] md:text-[22px] leading-relaxed text-white/80 mb-8 max-w-[560px] mx-auto">
            {DEK}
          </p>
          <div className="flex items-center justify-center gap-3 text-[13px] text-white/60">
            <span>{META.read}</span>
            <span>·</span>
            <span>{META.category}</span>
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
      {/* Background Image */}
      <img
        src={HERO_BG}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center scale-105"
      />

      {/* Base Dark Overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* GSAP Overlay */}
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
            Every signal is a chance to keep them.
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

/* ─── ARTICLE ────────────────────────────────────────────────── */
function Article() {
  const [declineRef, declineVisible] = useInView(0.1);
  const [segmentRef, segmentVisible] = useInView(0.1);
  const [activationRef, activationVisible] = useInView(0.1);
  const [pricingRef, pricingVisible] = useInView(0.1);
  const [proactiveRef, proactiveVisible] = useInView(0.1);

  return (
    <>
      <FadeUp>
        <P>Losing customers is part of every business.</P>
        <P>But in SaaS, customers rarely leave overnight.</P>
        <P>They slowly stop logging in. They use fewer features. They invite fewer teammates.</P>
        <P>Eventually, they don't renew.</P>
        <P>By the time a company notices, the customer has usually made up their mind.</P>
        <P>The good news? Most churn starts much earlier, which means it can often be prevented.</P>
      </FadeUp>

      <H2 id="early-signals">Churn starts long before renewal</H2>
      <FadeUp>
        <P>Many businesses think churn happens when a customer cancels their subscription.</P>
        <P>That's only when it becomes visible.</P>
        <P>The real decision often happens weeks or even months before that.</P>
      </FadeUp>

      <Callout>
        Imagine someone who used to log in every day. Now they log in once a week. Support requests stop. No one new joins their workspace. Activity slowly fades. These are often the first signs that a customer is losing interest.
      </Callout>

      <div ref={declineRef}>
        <EngagementDeclineChart animate={declineVisible} />
      </div>

      <FadeUp>
        <P>Instead of waiting for renewal, companies should watch for these early signals.</P>
      </FadeUp>

      <H2 id="first-90-days">The first 90 days matter the most</H2>
      <FadeUp>
        <P>The beginning of the customer journey is where trust is built.</P>
        <P>If someone signs up but struggles to get started, there's a good chance they won't stay for long.</P>
        <P>Think about buying a new piece of software. If everything works smoothly, you quickly see its value. But if setup is confusing, important features are hard to find, or integrations don't work, frustration builds almost immediately.</P>
        <P>Many companies lose customers not because the product is bad, but because the first experience isn't good enough.</P>
      </FadeUp>

      <H2 id="onboarding">One onboarding doesn't fit everyone</H2>
      <FadeUp>
        <P>Not every customer has the same goal.</P>
        <P>A developer wants API documentation. A finance team wants security and compliance information. An operations team may care more about integrations.</P>
        <P>Sending everyone through the same onboarding journey usually creates unnecessary friction.</P>
        <P>The better approach is simple. Show people what matters most to them first.</P>
      </FadeUp>

      <H2 id="activation">Activation is more than logging in</H2>
      <FadeUp>
        <P>Many companies celebrate signups. Some celebrate first logins. Neither tells you whether someone actually found value.</P>
        <P>Real activation happens when a customer experiences their first meaningful success.</P>
      </FadeUp>

      <Callout>
        For a project management tool, that might be creating and completing a project. For a CRM, it could be closing the first deal. For a communication platform, it might be sending the first successful message. Every product has its own "aha" moment.
      </Callout>

      <div ref={activationRef}>
        <ActivationComparisonChart animate={activationVisible} />
      </div>

      <FadeUp>
        <P>The sooner customers reach it, the more likely they are to stay.</P>
      </FadeUp>

      <H2 id="segments">Looking at averages can hide problems</H2>
      <FadeUp>
        <P>Imagine your company has an 8% churn rate. That sounds healthy.</P>
        <P>But what if enterprise customers have only 3% churn, while small businesses have 22%?</P>
        <P>The average hides what's really happening.</P>
      </FadeUp>

      <div ref={segmentRef}>
        <SegmentChurnChart animate={segmentVisible} />
      </div>

      <FadeUp>
        <P>Different customer groups behave differently. That's why successful SaaS companies don't just measure overall churn.</P>
        <P>They compare different customer segments, industries, company sizes, and use cases. The details often tell a much more useful story.</P>
      </FadeUp>

      <H2 id="pricing">Pricing can push customers away</H2>
      <FadeUp>
        <P>People don't usually leave because software is expensive. They leave because the pricing feels confusing or unfair.</P>
        <P>Unexpected charges. Hidden limits. Seat upgrades they didn't expect. Usage bills that suddenly jump. None of these create trust.</P>
      </FadeUp>

      <div ref={pricingRef}>
        <PricingFrictionChart animate={pricingVisible} />
      </div>

      <Quote>Surprises belong in birthdays—not invoices.</Quote>

      <FadeUp>
        <P>Good pricing is easy to understand. Customers should always know what they're paying for and why.</P>
      </FadeUp>

      <H2 id="proactive">Don't wait until customers are unhappy</H2>
      <FadeUp>
        <P>Many customer success teams only step in when someone raises a complaint. By then, it's often too late.</P>
        <P>The best companies reach out much earlier.</P>
        <P>Maybe product usage suddenly drops. Maybe support tickets increase. Maybe key team members stop logging in. Each signal tells part of the story.</P>
      </FadeUp>

      <div ref={proactiveRef}>
        <ProactiveShiftChart animate={proactiveVisible} />
      </div>

      <FadeUp>
        <P>When these signals are combined, businesses can identify customers who may need help before they start thinking about leaving.</P>
      </FadeUp>

      <H2 id="data">Better data leads to better decisions</H2>
      <FadeUp>
        <P>You can't fix problems you can't see.</P>
        <P>If product events aren't tracked correctly, dashboards disagree with each other, or customer activity is missing, it's impossible to understand why people leave.</P>
        <P>Sometimes churn isn't even caused by the product. A failed payment. An expired credit card. A delayed procurement process. These small operational issues can cost companies customers just as easily as poor software.</P>
        <P>Good data helps separate real product problems from simple operational mistakes.</P>
      </FadeUp>

      <H2 id="conclusion">Final thoughts</H2>
      <FadeUp>
        <P>Every customer leaves for a reason.</P>
        <P>Sometimes it's the product. Sometimes it's pricing. Sometimes it's onboarding. And sometimes it's something as simple as a failed payment.</P>
        <P>The important part is recognizing the signs early.</P>
        <P>The companies with the best retention don't wait for renewal day to understand their customers. They pay attention from day one.</P>
      </FadeUp>

      <Quote>Because preventing churn is almost always easier than winning a customer back.</Quote>
    </>
  );
}

/* ─── PAGE ───────────────────────────────────────────────────── */
export default function ChurnBlog() {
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