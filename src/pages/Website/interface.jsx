"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import kynosBg from "../../assets/bgkynos.jpg";
import {
  Eye,
  Target,
  Clock,
  Zap,
  Sparkle,
  Sparkles,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";
gsap.registerPlugin(ScrollTrigger);

const nodeCards = [
  {
    title: "AI Agents",
    description: "Help intelligent agents operate as situations and dynamics evolve.",
  },
  {
    title: "Real-Time-Decision",
    description: "Support decisions where conditions can change continuously.",
  },
  {
    title: "Enterprise Systems",
    description: "Connect intelligence across complex operational environments.",
  },
  {
    title: "RTB",
    description: "Support decision environments where timing and changing signals matter.",
  },
  {
    title: "M2M",
    description: "Prepare infrastructure for increasingly autonomous machine interactions.",
  },
];

export default function App() {
  const containerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.refresh();
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="interface"
      ref={containerRef}
      className="relative w-full min-h-screen overflow-hidden"
      style={{
        backgroundImage: `url(${kynosBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/45" />

      <div className="relative z-10 flex min-h-screen w-full flex-col items-center">
        {/* ===================== HEADER ===================== */}
        <div className="w-full px-4 sm:px-6 pt-24 sm:pt-24 md:pt-28 text-center">
          <div className="mx-auto max-w-5xl">
             <div
              className="flex items-center mb-4 justify-center gap-2 text-sm uppercase tracking-relaxed text-white/90"
            >
              <Sparkle className="h-4 w-4 text-text-white/90" />

              <span>The Interface</span>
            </div>
            <h1 className="font-decog tracking-wide text-white text-[clamp(28px,4.5vw,48px)] leading-[1.1]">
              A new building block for intelligent systems.
            </h1>
            <p className="mt-5 sm:mt-6 text-[14px] sm:text-base md:text-xl leading-relaxed font-medium text-white/80">
              A proprietary technology designed for systems operating across
              complex and changing environments.
            </p>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ===================== DESKTOP ============================ */}
        {/* ========================================================= */}
        <div className="relative w-full flex-1 hidden md:flex items-center justify-center pb-16 sm:pb-20 md:pb-24">
          <div
            className="relative"
            style={{
              width: "clamp(320px, calc(100% - 480px), 1280px)",
              aspectRatio: "1280 / 600",
            }}
          >
            <svg
              width="1280"
              height="600"
              viewBox="0 0 1280 832"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute inset-0 w-full h-full"
              preserveAspectRatio="xMidYMid meet"
            >
              <style>
                {`
                  @keyframes whiteFlow {
                    0% { stroke-dashoffset: 1; }
                    100% { stroke-dashoffset: -1; }
                  }
                  @keyframes whiteFlowReverse {
                    0% { stroke-dashoffset: -1; }
                    100% { stroke-dashoffset: 1; }
                  }
                  .energy-flow {
                    stroke-dasharray: 0.14 1;
                    animation: whiteFlow 3s linear infinite;
                  }
                  .energy-flow-reverse {
                    stroke-dasharray: 0.14 1;
                    animation: whiteFlowReverse 3s linear infinite;
                  }
                  .base-line { opacity: 0.32; }
                  .base-circle { opacity: 0.48; }
                `}
              </style>
              <defs>
                <linearGradient id="bluePurpleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="35%" stopColor="#BAE6FD" />
                  <stop offset="50%" stopColor="#FFFFFF" />
                  <stop offset="68%" stopColor="#818CF8" />
                  <stop offset="100%" stopColor="#3B0764" />
                </linearGradient>
                <filter id="energyGlow" x="-100%" y="-100%" width="300%" height="300%" colorInterpolationFilters="sRGB">
                  <feGaussianBlur stdDeviation="6" result="blur1" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="blur2" />
                  <feMerge>
                    <feMergeNode in="blur1" />
                    <feMergeNode in="blur2" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="centerGlowFilter" x="-200%" y="-200%" width="400%" height="400%" colorInterpolationFilters="sRGB">
                  <feGaussianBlur stdDeviation="13" result="blur" />
                  <feColorMatrix in="blur" type="matrix" values="0.4 0 0 0 0.2 0 0.3 0 0 0.3 0 0 1 0 1 0 0 0 1 0" />
                </filter>
                <filter id="outerGlowFilter" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="5" />
                </filter>
              </defs>

              {/* ================= CENTER ================= */}
              <path
                d="M639.5 354.5C671.494 354.5 697.5 380.876 697.5 413.5C697.5 446.124 671.494 472.5 639.5 472.5C607.506 472.5 581.5 446.124 581.5 413.5C581.5 380.876 607.506 354.5 639.5 354.5Z"
                stroke="white" strokeWidth="5" opacity="0.55"
              />

              {/* ================= OUTER CIRCLES ================= */}
              <path d="M1172 69.5C1209.3 69.5 1239.5 99.5138 1239.5 136.5C1239.5 173.486 1209.3 203.5 1172 203.5C1134.7 203.5 1104.5 173.486 1104.5 136.5C1104.5 99.5138 1134.7 69.5 1172 69.5Z" stroke="white" strokeWidth="5" opacity="0.42" />
              <path d="M1172 625.5C1209.31 625.5 1239.5 655.307 1239.5 692C1239.5 728.693 1209.31 758.5 1172 758.5C1134.69 758.5 1104.5 728.693 1104.5 692C1104.5 655.307 1134.69 625.5 1172 625.5Z" stroke="white" strokeWidth="5" opacity="0.42" />
              <path d="M639 627.5C676.296 627.5 706.5 657.514 706.5 694.5C706.5 731.486 676.296 761.5 639 761.5C601.704 761.5 571.5 731.486 571.5 694.5C571.5 657.514 601.704 627.5 639 627.5Z" stroke="white" strokeWidth="5" opacity="0.42" />
              <circle cx="69.5" cy="69.5" r="67" transform="matrix(-1 0 0 1 176 67)" stroke="white" strokeWidth="5" opacity="0.42" />
              <path d="M106.5 625.5C69.4799 625.5 39.5 655.29 39.5 692C39.5 728.71 69.4799 758.5 106.5 758.5C143.52 758.5 173.5 728.71 173.5 692C173.5 655.29 143.52 625.5 106.5 625.5Z" stroke="white" strokeWidth="5" opacity="0.42" />

              {/* ================= BASE LINES ================= */}
              <path d="M679 369C723.197 220.717 1173 310.106 1173 202" stroke="white" strokeWidth="4" strokeLinecap="round" className="base-line" />
              <path d="M1174 625C1129.89 474.448 682 564.76 682 455" stroke="white" strokeWidth="4" strokeLinecap="round" className="base-line" />
              <path d="M638.277 627.923C490.626 575.002 735.608 488.45 637.775 471.894" stroke="white" strokeWidth="4" strokeLinecap="round" className="base-line" />
              <path d="M599 373C554.651 222.366 105 315.82 105 206" stroke="white" strokeWidth="4" strokeLinecap="round" className="base-line" />
              <path d="M105 625C149.386 474.152 602 567.976 602 458" stroke="white" strokeWidth="4" strokeLinecap="round" className="base-line" />

              {/* ================= ANIMATED ENERGY ================= */}
              <path d="M679 369C723.197 220.717 1173 310.106 1173 202" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" filter="url(#energyGlow)" className="energy-flow" style={{ animationDelay: "0s" }} />
              <path d="M1174 625C1129.89 474.448 682 564.76 682 455" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" filter="url(#energyGlow)" className="energy-flow-reverse" style={{ animationDelay: "0.6s" }} />
              <path d="M638.277 627.923C490.626 575.002 735.608 488.45 637.775 471.894" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" filter="url(#energyGlow)" className="energy-flow-reverse" style={{ animationDelay: "1.2s" }} />
              <path d="M599 373C554.651 222.366 105 315.82 105 206" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" filter="url(#energyGlow)" className="energy-flow" style={{ animationDelay: "1.8s" }} />
              <path d="M105 625C149.386 474.152 602 567.976 602 458" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" filter="url(#energyGlow)" className="energy-flow-reverse" style={{ animationDelay: "2.4s" }} />

              {/* ================= CENTER GLOW ================= */}
              <circle cx="650" cy="413" r="28" fill="url(#bluePurpleGradient)" opacity="0.20" filter="url(#centerGlowFilter)" />

              {/* CENTER ICON (static, no animation) */}
              <path d="M659.582 404.716C665.668 410.612 663.992 421.054 656.244 424.546C652.27 426.338 645.737 424.613 644.908 430.79C644.058 437.128 649.691 438.484 654.778 437.732C670.564 435.396 679.976 418.584 673.77 403.961C667.234 388.565 647.313 384.029 634.634 395.188C629.71 399.523 625.58 407.854 626.455 414.491C627.121 419.557 634.117 421.532 637.387 417.438C639.109 415.285 638.567 413.721 638.995 411.304C640.66 401.881 652.634 397.988 659.582 404.716Z" fill="white" opacity="0.92" />
              <path d="M603 402.181C603 402.181 621.786 430.492 625.354 436.008C630.133 443.393 639.971 439.03 638.685 432.951C637.852 429.02 639.057 426.631 642.089 423.419C643.014 422.439 644.874 421.136 646.121 420.605C649.943 418.975 654.389 420.704 656.61 416.164C659.349 410.574 652.901 404.914 647.57 408.42C644.02 410.753 645.394 414.246 644.162 417.65C642.929 421.058 639.956 423.971 636.471 425.067C634.859 425.573 633.144 425.977 631.543 425.879C628.195 425.675 625.609 425.074 623.079 421.715C622.137 420.465 620.897 418.785 620.476 415.995C619.757 411.249 622.885 406.253 618.099 402.799C612.211 398.544 603 402.181 603 402.181Z" fill="white" opacity="0.92" />
              <path d="M651.167 419.433H650.657C647.313 419.433 644.603 416.746 644.603 413.429C644.603 410.113 647.313 407.425 650.657 407.425H651.167C654.511 407.425 657.221 410.113 657.221 413.429C657.221 416.746 654.511 419.433 651.167 419.433Z" fill="#F2C14C" />

              {/* Desktop bottom icon */}
              <path d="M644.583 698.042L623.282 719.341C622.781 719.842 622.186 720.239 621.532 720.51C620.878 720.781 620.177 720.921 619.469 720.921C618.038 720.921 616.667 720.353 615.655 719.342C614.644 718.331 614.075 716.959 614.075 715.529C614.075 714.099 614.643 712.727 615.654 711.716L636.963 690.414" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M649.667 705.667L664.917 690.417" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M663.646 691.688L643.312 671.354" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M629.333 685.333L644.583 670.083" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M630.604 684.062L650.937 704.396" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* Desktop left bottom icon */}
              <path d="M87.7085 716.75H123.292" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M87.7085 664.25H123.292" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M118.208 716.75V705.798C118.208 704.406 117.672 703.071 116.719 702.087L105.5 690.5L94.2809 702.087C93.3275 703.071 92.7918 704.406 92.7915 705.798V716.75" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M92.7915 664.25V675.201C92.7918 676.594 93.3275 677.929 94.2809 678.913L105.5 690.5L116.719 678.913C117.672 677.929 118.208 676.594 118.208 675.201V664.25" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* Desktop right bottom icon */}
              <path d="M1172 703.625V714.125" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1177.57 678.766L1179.8 677.763" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1179.8 671.737L1177.57 670.731" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1183.73 667.473L1182.8 665.048" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1183.73 682.026L1182.8 684.449" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1189.27 667.473L1190.2 665.048" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1190.2 684.452L1189.27 682.026" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1193.2 671.737L1195.43 670.731" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1193.2 677.763L1195.43 678.769" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1196.17 693.125V698.375C1196.17 699.767 1195.66 701.103 1194.75 702.087C1193.84 703.072 1192.62 703.625 1191.33 703.625H1152.67C1151.38 703.625 1150.16 703.072 1149.25 702.087C1148.34 701.103 1147.83 699.767 1147.83 698.375V672.125C1147.83 670.733 1148.34 669.397 1149.25 668.413C1150.16 667.428 1151.38 666.875 1152.67 666.875H1169.58" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1162.33 714.125H1181.67" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1186.5 682.625C1190.5 682.625 1193.75 679.099 1193.75 674.75C1193.75 670.401 1190.5 666.875 1186.5 666.875C1182.5 666.875 1179.25 670.401 1179.25 674.75C1179.25 679.099 1182.5 682.625 1186.5 682.625Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* Desktop top-left icon */}
              <path d="M106 125.333V115.167H96" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M121 125.333H91C88.2386 125.333 86 127.609 86 130.417V150.75C86 153.557 88.2386 155.833 91 155.833H121C123.761 155.833 126 153.557 126 150.75V130.417C126 127.609 123.761 125.333 121 125.333Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M81 140.583H86" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M126 140.583H131" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M113.5 138.042V143.125" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M98.5 138.042V143.125" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* Desktop top-right icon */}
              <path d="M1168.58 118.761L1156.08 131.906" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1187.92 139.094L1175.42 152.239" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1157.5 135.5H1186.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1172 160.917C1174.67 160.917 1176.83 158.641 1176.83 155.833C1176.83 153.026 1174.67 150.75 1172 150.75C1169.33 150.75 1167.17 153.026 1167.17 155.833C1167.17 158.641 1169.33 160.917 1172 160.917Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1172 120.25C1174.67 120.25 1176.83 117.974 1176.83 115.167C1176.83 112.359 1174.67 110.083 1172 110.083C1169.33 110.083 1167.17 112.359 1167.17 115.167C1167.17 117.974 1169.33 120.25 1172 120.25Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1191.33 140.583C1194 140.583 1196.17 138.307 1196.17 135.5C1196.17 132.693 1194 130.417 1191.33 130.417C1188.66 130.417 1186.5 132.693 1186.5 135.5C1186.5 138.307 1188.66 140.583 1191.33 140.583Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M1152.67 140.583C1155.34 140.583 1157.5 138.307 1157.5 135.5C1157.5 132.693 1155.34 130.417 1152.67 130.417C1150 130.417 1147.83 132.693 1147.83 135.5C1147.83 138.307 1150 140.583 1152.67 140.583Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
            </svg>

            {/* ================= DESKTOP LABELS ================= */}
            <div className="absolute -translate-x-full -translate-y-1/2 text-right w-[250px]" style={{ left: "calc(16.08% - 14px)", top: "16.41%" }}>
              <h3 className="text-white text-2xl font-semibold">AI Agents</h3>
              <p className="font-semibold mt-2 text-white/80 text-xl">Help intelligent agents operate as situations and dynamics evolve.</p>
            </div>
            <div className="absolute -translate-x-full -translate-y-1/2 text-right w-[250px]" style={{ left: "calc(16.08% - 14px)", top: "83.17%" }}>
              <h3 className="text-white text-2xl font-semibold tracking-wide">Real-Time-Decision</h3>
              <p className="font-semibold mt-2 text-white/80 text-xl">Support decisions where conditions can change continuously.</p>
            </div>
            <div className="absolute -translate-y-1/2 text-left w-[250px]" style={{ left: "calc(83.8% + 14px)", top: "16.41%" }}>
              <h3 className="text-white text-2xl font-semibold tracking-wide">Enterprise Systems</h3>
              <p className="font-semibold mt-2 text-white/80 text-xl">Connect intelligence across complex operational environments.</p>
            </div>
            <div className="absolute -translate-y-1/2 text-left w-[250px]" style={{ left: "calc(83.8% + 14px)", top: "83.17%" }}>
              <h3 className="text-white text-2xl font-semibold tracking-wide">RTB</h3>
              <p className="font-semibold mt-2 text-white/80 text-xl">Support decision environments where timing and changing signals matter.</p>
            </div>
            <div className="absolute -translate-x-1/2 text-center w-[300px]" style={{ left: "49.92%", top: "94%" }}>
              <h3 className="text-white text-2xl font-semibold tracking-wide">M2M</h3>
              <p className="font-semibold mt-2 text-white/80 text-xl">Prepare infrastructure for increasingly autonomous machine interactions.</p>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ======================= MOBILE =========================== */}
        {/* ========================================================= */}
        <div className="md:hidden w-full flex-1 flex flex-col items-center justify-start px-0 ">
          <div className="relative w-full max-w-[402px]">
            <svg
              width="402"
              height="400"
              viewBox="0 0 402 874"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto"
              preserveAspectRatio="xMidYMid meet"
            >
              <style>
                {`
                  @keyframes mobileWhiteFlow {
                    0% { stroke-dashoffset: 1; }
                    100% { stroke-dashoffset: -1; }
                  }
                  @keyframes mobileWhiteFlowReverse {
                    0% { stroke-dashoffset: -1; }
                    100% { stroke-dashoffset: 1; }
                  }
                  .mobile-energy-flow {
                    stroke-dasharray: 0.13 1;
                    animation: mobileWhiteFlow 3.4s linear infinite;
                  }
                  .mobile-energy-flow-reverse {
                    stroke-dasharray: 0.13 1;
                    animation: mobileWhiteFlowReverse 3.4s linear infinite;
                  }
                  .mobile-base-line { opacity: 0.32; }
                `}
              </style>

              {/* ================= NODE CIRCLES ================= */}
              <circle cx="201" cy="98" r="38" stroke="white" strokeWidth="4" opacity="0.55" />
              <circle cx="63" cy="329" r="38" stroke="white" strokeWidth="4" opacity="0.45" />
              <circle cx="339" cy="329" r="38" stroke="white" strokeWidth="4" opacity="0.45" />
              <circle cx="201" cy="762" r="38" stroke="white" strokeWidth="4" opacity="0.45" />
              <circle cx="338" cy="627" r="38" stroke="white" strokeWidth="4" opacity="0.45" />
              <circle cx="63" cy="627" r="38" stroke="white" strokeWidth="4" opacity="0.45" />

              {/* ================= BASE CONNECTOR LINES ================= */}
              <path d="M161.5 99C161.5 99 98 84.5001 98 109C98 133.5 157.661 231 131.161 225C104.66 219 63.785 182.422 49.1607 204.5C34.5364 226.579 63.1611 289.5 63.1611 289.5" stroke="white" strokeWidth="4" strokeLinecap="round" className="mobile-base-line" />
              <path d="M240.5 97C240.5 97 301.5 80 301.5 104.5C301.5 129 244 231 270.5 225C297 219 337.876 182.422 352.5 204.5C367.124 226.578 338.5 289.5 338.5 289.5" stroke="white" strokeWidth="4" strokeLinecap="round" className="mobile-base-line" />
              <path d="M223.694 132C223.694 132 262.194 265.5 223.694 308.34C185.194 351.18 144.752 542.621 118.194 524.839C91.6357 507.057 50.6713 398.65 36.0151 464.083C21.3589 529.517 61.9999 588.5 61.9999 588.5" stroke="white" strokeWidth="4" strokeLinecap="round" className="mobile-base-line" />
              <path d="M180 131.66C180 131.66 141.5 265.16 180 308C218.5 350.84 258.941 542.282 285.5 524.499C312.058 506.717 353.022 398.31 367.678 463.744C382.335 529.177 340 588.5 340 588.5" stroke="white" strokeWidth="4" strokeLinecap="round" className="mobile-base-line" />
              <path d="M200 723.5C200 723.5 160.9 681.651 161 649C161.099 616.517 204.081 606.66 203.5 577.5C202.92 548.34 174.526 543.849 174.5 518C174.471 488.161 204.977 480.74 213 452C227.529 399.956 196.889 367.792 202 314C205.517 276.985 257 191.5 213 224C176.981 250.605 202 139 202 139" stroke="white" strokeWidth="4" strokeLinecap="round" className="mobile-base-line" />

              {/* ================= ANIMATED FLOW — all originate from the main circle, same speed ================= */}
              <path d="M161.5 99C161.5 99 98 84.5001 98 109C98 133.5 157.661 231 131.161 225C104.66 219 63.785 182.422 49.1607 204.5C34.5364 226.579 63.1611 289.5 63.1611 289.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" className="mobile-energy-flow" style={{ animationDelay: "0s", filter: "drop-shadow(0 0 5px rgba(255,255,255,0.9))" }} />
              <path d="M240.5 97C240.5 97 301.5 80 301.5 104.5C301.5 129 244 231 270.5 225C297 219 337.876 182.422 352.5 204.5C367.124 226.578 338.5 289.5 338.5 289.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" className="mobile-energy-flow" style={{ animationDelay: "0.68s", filter: "drop-shadow(0 0 5px rgba(255,255,255,0.9))" }} />
              <path d="M223.694 132C223.694 132 262.194 265.5 223.694 308.34C185.194 351.18 144.752 542.621 118.194 524.839C91.6357 507.057 50.6713 398.65 36.0151 464.083C21.3589 529.517 61.9999 588.5 61.9999 588.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" className="mobile-energy-flow" style={{ animationDelay: "1.36s", filter: "drop-shadow(0 0 5px rgba(255,255,255,0.9))" }} />
              <path d="M180 131.66C180 131.66 141.5 265.16 180 308C218.5 350.84 258.941 542.282 285.5 524.499C312.058 506.717 353.022 398.31 367.678 463.744C382.335 529.177 340 588.5 340 588.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" className="mobile-energy-flow" style={{ animationDelay: "2.04s", filter: "drop-shadow(0 0 5px rgba(255,255,255,0.9))" }} />
              <path d="M200 723.5C200 723.5 160.9 681.651 161 649C161.099 616.517 204.081 606.66 203.5 577.5C202.92 548.34 174.526 543.849 174.5 518C174.471 488.161 204.977 480.74 213 452C227.529 399.956 196.889 367.792 202 314C205.517 276.985 257 191.5 213 224C176.981 250.605 202 139 202 139" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" pathLength="1" className="mobile-energy-flow-reverse" style={{ animationDelay: "2.72s", filter: "drop-shadow(0 0 5px rgba(255,255,255,0.9))" }} />

              {/* ================= TOP CENTER VYNQE ICON (static, no animation) ================= */}
              <path d="M214.915 90.8091C219.101 94.8639 217.948 102.046 212.62 104.448C209.886 105.68 205.393 104.493 204.823 108.742C204.238 113.101 208.112 114.034 211.611 113.516C222.468 111.91 228.942 100.347 224.673 90.2895C220.178 79.7006 206.477 76.581 197.757 84.2557C194.37 87.2376 191.529 92.967 192.131 97.5316C192.589 101.016 197.401 102.374 199.65 99.559C200.834 98.0778 200.462 97.0024 200.756 95.3399C201.902 88.859 210.137 86.1816 214.915 90.8091Z" fill="white" />
              <path d="M176 89.0651C176 89.0651 188.921 108.537 191.374 112.331C194.661 117.41 201.427 114.409 200.543 110.228C199.97 107.524 200.799 105.881 202.884 103.673C203.52 102.998 204.799 102.102 205.657 101.737C208.286 100.616 211.344 101.805 212.871 98.6826C214.755 94.838 210.32 90.9451 206.654 93.3567C204.212 94.9612 205.158 97.3632 204.31 99.7047C203.462 102.049 201.418 104.052 199.02 104.806C197.911 105.154 196.732 105.432 195.631 105.364C193.328 105.224 191.55 104.811 189.81 102.501C189.162 101.64 188.309 100.485 188.019 98.5666C187.525 95.302 189.676 91.8658 186.384 89.4904C182.335 86.5641 176 89.0651 176 89.0651Z" fill="white" />
              <path d="M209.128 100.931H208.777C206.477 100.931 204.613 99.0827 204.613 96.8016C204.613 94.5206 206.477 92.6721 208.777 92.6721H209.128C211.428 92.6721 213.292 94.5206 213.292 96.8016C213.292 99.0827 211.428 100.931 209.128 100.931Z" fill="#F2C14C" />

              {/* ================= LEFT MIDDLE ICON ================= */}
              <path d="M62.9998 320.667V312.333H54.6665" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M75.5002 320.667H50.5002C48.199 320.667 46.3335 322.532 46.3335 324.833V341.5C46.3335 343.801 48.199 345.667 50.5002 345.667H75.5002C77.8013 345.667 79.6668 343.801 79.6668 341.5V324.833C79.6668 322.532 77.8013 320.667 75.5002 320.667Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M42.1665 333.167H46.3332" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M79.6665 333.167H83.8332" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M69.25 331.083V335.25" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M56.75 331.083V335.25" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* ================= RIGHT MIDDLE ICON ================= */}
              <path d="M336.054 315.279L325.279 326.054" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M352.721 331.946L341.946 342.721" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M326.5 329H351.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M339 349.833C341.301 349.833 343.167 347.968 343.167 345.667C343.167 343.365 341.301 341.5 339 341.5C336.699 341.5 334.833 343.365 334.833 345.667C334.833 347.968 336.699 349.833 339 349.833Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M339 316.5C341.301 316.5 343.167 314.634 343.167 312.333C343.167 310.032 341.301 308.167 339 308.167C336.699 308.167 334.833 310.032 334.833 312.333C334.833 314.634 336.699 316.5 339 316.5Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M355.667 333.167C357.968 333.167 359.833 331.301 359.833 329C359.833 326.699 357.968 324.833 355.667 324.833C353.365 324.833 351.5 326.699 351.5 329C351.5 331.301 353.365 333.167 355.667 333.167Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M322.333 333.167C324.634 333.167 326.5 331.301 326.5 329C326.5 326.699 324.634 324.833 322.333 324.833C320.032 324.833 318.167 326.699 318.167 329C318.167 331.301 320.032 333.167 322.333 333.167Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* ================= BOTTOM CENTER ICON ================= */}
              <path d="M205.167 764.083L187.706 781.542C187.296 781.952 186.809 782.278 186.273 782.5C185.736 782.722 185.162 782.837 184.581 782.837C183.409 782.837 182.284 782.372 181.455 781.543C180.626 780.714 180.16 779.59 180.16 778.417C180.16 777.245 180.625 776.121 181.454 775.292L198.921 757.831" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M209.333 770.333L221.833 757.833" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M220.792 758.875L204.125 742.208" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M192.667 753.667L205.167 741.167" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M193.708 752.625L210.375 769.292" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* ================= BOTTOM RIGHT ICON ================= */}
              <path d="M339 637.417V645.75" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M343.802 617.688L345.725 616.892" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M345.725 612.108L343.802 611.31" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M349.108 608.725L348.311 606.8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M349.108 620.275L348.311 622.198" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M353.892 608.725L354.69 606.8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M354.687 622.2L353.892 620.275" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M357.275 612.108L359.2 611.31" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M357.275 616.892L359.2 617.69" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M359.833 629.083V633.25C359.833 634.355 359.394 635.415 358.613 636.196C357.831 636.978 356.772 637.417 355.667 637.417H322.333C321.228 637.417 320.168 636.978 319.387 636.196C318.605 635.415 318.167 634.355 318.167 633.25V612.417C318.167 611.312 318.605 610.252 319.387 609.47C320.168 608.689 321.228 608.25 322.333 608.25H336.917" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M330.667 645.75H347.333" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M351.5 620.75C354.952 620.75 357.75 617.952 357.75 614.5C357.75 611.048 354.952 608.25 351.5 608.25C348.048 608.25 345.25 611.048 345.25 614.5C345.25 617.952 348.048 620.75 351.5 620.75Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />

              {/* ================= BOTTOM LEFT ICON ================= */}
              <path d="M48.4165 647.833H77.5832" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M48.4165 606.167H77.5832" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M73.4168 647.833V639.142C73.4166 638.037 72.9775 636.977 72.196 636.196L63.0002 627L53.8043 636.196C53.0229 636.977 52.5837 638.037 52.5835 639.142V647.833" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
              <path d="M52.5835 606.167V614.858C52.5837 615.963 53.0229 617.023 53.8043 617.804L63.0002 627L72.196 617.804C72.9775 617.023 73.4166 615.963 73.4168 614.858V606.167" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
            </svg>
          </div>

          {/* ================= MOBILE CARD CAROUSEL ================= */}
          <div className="w-full mt-6 overflow-x-auto pb-2">
            <div className="flex gap-4 px-5 w-max snap-x snap-mandatory">
              {nodeCards.map((card) => (
                <div
                  key={card.title}
                  className="snap-center shrink-0 w-[240px] rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm px-5 py-5 flex flex-col gap-3"
                >
                 
                  <h3 className="text-white text-lg font-semibold leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-white/80 text-base leading-relaxed font-medium">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}