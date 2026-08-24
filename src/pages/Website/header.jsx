"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Box, CircleX, Sparkle } from "lucide-react";
import gsap from "gsap";
import { Squircle } from "@squircle-js/react";
import { useNavigate } from "react-router-dom";

import vynqeLogo from "../../assets/vynqelogo.svg";
import vynqeLogoB from "../../assets/vynqelogob.svg";

const moreLinks = [
  { label: "Privacy", href: "/privacy" },
  { label: "Security", href: "/security" },
  { label: "FAQ", href: "/faq" },
  { label: "Blogs", href: "/blogs" },
];

// Shared premium gold styling tokens
const ctaGradient =
  "bg-[linear-gradient(180deg,#FFE8A3_0%,#FFCC33_45%,#FFC252_100%)]";

const ctaTransition =
  "transition-all duration-300 hover:-translate-y-[1px]";

export default function Header({ nav = [], menuOpen, setMenuOpen }) {
  const headerRef = useRef(null);
  const dropdownRef = useRef(null);
  const SparkleIconRef = useRef(null);
  const closeTimer = useRef(null);

  const [isDarkBg, setIsDarkBg] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const darkSections = document.querySelectorAll(".dark-section");

      let overDark = false;

      darkSections.forEach((section) => {
        const rect = section.getBoundingClientRect();

        if (rect.top <= 80 && rect.bottom >= 80) {
          overDark = true;
        }
      });

      setIsDarkBg(overDark);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!headerRef.current) return;

    gsap.fromTo(
      headerRef.current,
      { y: -14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        delay: 0.1,
      }
    );
  }, []);

  useEffect(() => {
    document.body.style.overflow =
      menuOpen || mobileMoreOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, mobileMoreOpen]);

  // Keep the two mobile panels mutually exclusive
  useEffect(() => {
    if (menuOpen) {
      setMobileMoreOpen(false);
    }
  }, [menuOpen]);

  useEffect(() => {
    if (mobileMoreOpen) {
      setMenuOpen(false);
    }
  }, [mobileMoreOpen, setMenuOpen]);

  // Track running rotation
  const rotationTotal = useRef(0);

  useEffect(() => {
    if (!dropdownRef.current) return;

    if (moreOpen) {
      gsap.killTweensOf(dropdownRef.current);

      gsap.set(dropdownRef.current, {
        display: "flex",
        pointerEvents: "auto",
      });

      gsap.fromTo(
        dropdownRef.current,
        {
          opacity: 0,
          y: -8,
          scale: 0.96,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.35,
          ease: "power3.out",
        }
      );

      rotationTotal.current += 360;

      gsap.to(SparkleIconRef.current, {
        rotate: rotationTotal.current,
        duration: 0.5,
        ease: "power2.out",
      });
    } else {
      gsap.killTweensOf(dropdownRef.current);

      gsap.to(dropdownRef.current, {
        opacity: 0,
        y: -8,
        scale: 0.96,
        duration: 0.2,
        ease: "power2.in",

        onComplete: () => {
          if (dropdownRef.current) {
            dropdownRef.current.style.display = "none";
            dropdownRef.current.style.pointerEvents = "none";
          }
        },
      });
    }
  }, [moreOpen]);

  const openMore = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
    }

    setMoreOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
    }

    closeTimer.current = setTimeout(() => {
      setMoreOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) {
        clearTimeout(closeTimer.current);
      }
    };
  }, []);

  const barBg = isDarkBg
    ? "bg-white/10 border border-white/20 ring-white/10"
    : "bg-white/70 border border-black/10 ring-black/5";

  const navText = isDarkBg
    ? "text-white/80 hover:text-white"
    : "text-black/70 hover:text-black";

  const iconBtn = isDarkBg
    ? "bg-white/10 border border-white/20 text-white hover:bg-white/15"
    : "bg-black/5 border border-black/10 text-black hover:bg-black/8";

  // Premium gold-themed panel
  const goldPanel =
    "bg-[#FFFDF6]/95 border border-[#FFCC33]/40 text-[#5b3d00]";

  // Soft stone-white sparkle color
  const sparkleColor = "#fffff0";

  return (
    <header
      ref={headerRef}
      className="fixed top-0 left-0 right-0 z-[100] px-3 sm:px-5 md:px-8 pt-2"
    >
      <div className="mx-auto max-w-7xl relative flex justify-center md:block">

        <Squircle
          cornerRadius={50}
          cornerSmoothing={1}
          as="div"
          className={[
            "relative items-center",
            "inline-flex md:flex",
            "justify-center md:justify-between",
            "gap-3 md:gap-0",
            "backdrop-blur-xl",
            "px-3 sm:px-4 py-2.5",
            "transition-all duration-500 ease-in-out",
            "w-auto md:w-full",
            barBg,
          ].join(" ")}
        >

          {/* Desktop Logo */}
          <a
            href="/"
            className="hidden md:flex items-center min-w-[112px]"
          >
            <img
              src={isDarkBg ? vynqeLogo : vynqeLogoB}
              alt="Vynqe"
              className="h-6 w-auto transition-opacity duration-500"
            />
          </a>

          {/* Mobile Logo */}
          <a
            href="#top"
            className="md:hidden flex items-center"
          >
            <img
              src={isDarkBg ? vynqeLogo : vynqeLogoB}
              alt="Vynqe"
              className="h-6 w-auto transition-opacity duration-500"
            />
          </a>

          {/* ---------- Desktop Navigation ---------- */}
          <nav className="hidden md:flex items-center gap-7">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-[15px] leading-none font-medium transition-colors duration-300 ${navText}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* ---------- Desktop Right Cluster ---------- */}
          <div className="hidden md:flex items-center gap-2">

            {/* Primary CTA */}
            <button
              onClick={() => navigate("/bookdemo")}
              className="group inline-flex items-center justify-center gap-3 px-2.5 py-2.5 pl-6 rounded-full text-sm font-bold  uppercase text-[#8A5A00] bg-[linear-gradient(180deg,#FFE8A3_0%,#FFCC33_45%,#FFC252_100%)] shadow-lg transition-all duration-300 hover:-translate-y-[1px]"
            >
              Request Demo

              <span className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center">
                <ArrowUpRight
                  size={13}
                  className="group-hover:rotate-45 transition-transform"
                />
              </span>
            </button>

            {/* Sparkle Button */}
            <Squircle
              cornerRadius={50}
              as="button"
              aria-label="Request Demo"
              onMouseEnter={openMore}
              onMouseLeave={scheduleClose}
              onFocus={openMore}
              onBlur={scheduleClose}
              className={`p-2.5 text-white ${ctaGradient} shadow-lg ${ctaTransition} hover:shadow-xl`}
            >
              <span
                ref={SparkleIconRef}
                className="flex items-center justify-center"
              >
                <Sparkle
                  size={19}
                  fill={sparkleColor}
                  color={sparkleColor}
                  strokeWidth={1.8}
                />
              </span>
            </Squircle>
          </div>

          {/* ---------- Mobile Right Cluster ---------- */}
          <div className="md:hidden flex items-center gap-2">

            {/* Mobile Menu */}
            <Squircle
              cornerRadius={50}
              as="button"
              aria-label="Open navigation menu"
              onClick={() => setMenuOpen(!menuOpen)}
              className={`p-2.5 transition-colors duration-300 ${iconBtn}`}
            >
              {menuOpen ? (
                <CircleX size={21} />
              ) : (
                <Box size={21} />
              )}
            </Squircle>

            {/* Mobile Sparkle */}
            <Squircle
              cornerRadius={50}
              as="button"
              aria-label="Open Request Demo menu"
              onClick={() => setMobileMoreOpen(!mobileMoreOpen)}
              className={`p-2.5 text-white ${ctaGradient} shadow-lg ${ctaTransition} hover:shadow-xl`}
            >
              {mobileMoreOpen ? (
                <CircleX size={21} />
              ) : (
                <Sparkle
                  size={21}
                  fill={sparkleColor}
                  color={sparkleColor}
                  strokeWidth={1.8}
                />
              )}
            </Squircle>
          </div>
        </Squircle>

        {/* ---------- Desktop Dropdown ---------- */}
        <div
          ref={dropdownRef}
          onMouseEnter={openMore}
          onMouseLeave={scheduleClose}
          style={{
            display: "none",
          }}
          className={`hidden md:flex absolute right-3 sm:right-4 top-[calc(100%+10px)] w-56 flex-col gap-1 p-2 rounded-2xl shadow-2xl ring-1 ring-black/5 backdrop-blur-xl z-[110] ${goldPanel}`}
        >
          {moreLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="w-full text-left px-3 py-2.5 text-[15px] font-medium rounded-xl transition-colors hover:bg-[#FFF4D6]"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* ---------- Mobile Navigation Panel ---------- */}
        {menuOpen && (
          <div className="fixed inset-0 top-[76px] left-0 right-0 z-[95] md:hidden px-3">

            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
              onClick={() => setMenuOpen(false)}
            />

            <div className="relative mt-2">
              <Squircle
                cornerRadius={28}
                cornerSmoothing={1}
                className={`w-full shadow-2xl p-4 ${goldPanel}`}
              >
                <div className="grid grid-cols-2 gap-2">
                  {nav.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="w-full text-left px-3 py-3 text-[15px] font-medium rounded-2xl transition-colors hover:bg-[#FFF4D6]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </Squircle>
            </div>
          </div>
        )}

        {/* ---------- Mobile Request Demo Panel ---------- */}
        {mobileMoreOpen && (
          <div className="fixed inset-0 top-[76px] left-0 right-0 z-[95] md:hidden px-3">

            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
              onClick={() => setMobileMoreOpen(false)}
            />

            <div className="relative mt-2">
              <Squircle
                cornerRadius={28}
                cornerSmoothing={1}
                className={`w-full shadow-2xl p-4 ${goldPanel}`}
              >

                {/* Mobile CTA */}
                <button
                  onClick={() => {
                    setMobileMoreOpen(false);
                    navigate("/bookdemo");
                  }}
                  className="group w-full flex items-center justify-center gap-3 py-4 text-[13px] font-bold uppercase tracking-[0.2em] text-[#8A5A00] bg-[linear-gradient(180deg,#FFE8A3_0%,#FFCC33_45%,#FFC252_100%)] rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-[1px]"
                >
                  Request Demo

                  <span className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center">
                    <ArrowUpRight
                      size={14}
                      className="group-hover:rotate-45 transition-transform"
                    />
                  </span>
                </button>

                <div className="my-3 h-px w-full bg-[#FFCC33]/25" />

                {/* Mobile More Links */}
                <div className="grid grid-cols-2 gap-2">
                  {moreLinks.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMoreOpen(false)}
                      className="w-full text-left px-3 py-3 text-[15px] font-medium rounded-2xl transition-colors hover:bg-[#FFF4D6]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>

              </Squircle>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}