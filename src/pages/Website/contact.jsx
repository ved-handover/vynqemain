"use client";

import React, { useState } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowUpRight,Sparkle, AtSign, Check, Mail } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLinkedinIn } from "@fortawesome/free-brands-svg-icons";
import vynqeLogo from "../../assets/contactvynqe.svg";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/* ---------------------------------------------------------
 * FIELD
 * --------------------------------------------------------- */

function Field({ label, children, err, ruleActive }) {
  return (
    <div className="relative z-10 w-full">
      <span className="block text-[15px] sm:text-[16px] font-semibold text-white mb-0.5">
        {label}
      </span>

      {children}

      <div
        className={cn(
          "h-px w-full mt-0.5 transition-colors duration-300",
          err
            ? "bg-red-500/50"
            : ruleActive
            ? "bg-white/40"
            : "bg-white/30"
        )}
      />

      {err && (
        <p className="mt-1 text-[11px] text-red-400/80">
          {err}
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
 * FOOTER LINKS
 * --------------------------------------------------------- */

const footerLinks = [
  { label: "Privacy", href: "/privacy" },
  { label: "Security", href: "/security" },
  { label: "FAQ", href: "/faq" },
  { label: "Blogs", href: "/blogs" },
];

/* ---------------------------------------------------------
 * BASIN
 * --------------------------------------------------------- */

const BASIN_ENDPOINT =
  "https://usebasin.com/f/fb9715d14dad";

/* ---------------------------------------------------------
 * GMAIL
 * Opens Gmail compose in browser with recipient filled.
 * --------------------------------------------------------- */

const GMAIL_COMPOSE_URL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=info@vynqe.com";

/* ---------------------------------------------------------
 * FIELD INPUT
 * --------------------------------------------------------- */

const fieldInput = cn(
  "bg-transparent text-white w-full outline-none",
  "pt-2 pb-2.5",
  "text-[14px] sm:text-[15px] font-light",
  "placeholder:text-white/80 border-0 ring-0 focus:outline-none",
  "transition-colors duration-200"
);

/* =========================================================
 * CONTACT SECTION
 * ========================================================= */

export default function ContactSectionVynqe() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [emailErr, setEmailErr] = useState("");
  const [submitErr, setSubmitErr] = useState("");
  const [focused, setFocused] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  /* ---------------------------------------------------------
   * FOCUS
   * --------------------------------------------------------- */

  const onFocus = (key) => {
    setFocused((prev) => ({
      ...prev,
      [key]: true,
    }));
  };

  const onBlur = (key) => {
    setFocused((prev) => ({
      ...prev,
      [key]: false,
    }));
  };

  /* ---------------------------------------------------------
   * INPUT CHANGE
   * --------------------------------------------------------- */

  const set = (key) => (e) => {
    setFormData((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  /* ---------------------------------------------------------
   * SUBMIT
   * --------------------------------------------------------- */

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || success) return;

    /* Required fields */
    if (!formData.name.trim()) return;
    if (!formData.message.trim()) return;

    /* Email validation */
    if (!isValidEmail(formData.email)) {
      setEmailErr("Enter a valid email.");
      return;
    }

    setEmailErr("");
    setSubmitErr("");
    setLoading(true);

    try {
      const res = await fetch(BASIN_ENDPOINT, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },

        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(
          text || `Server error ${res.status}`
        );
      }

      /* -----------------------------------------------------
       * SUCCESS
       * ----------------------------------------------------- */

      setSuccess(true);

      setFormData({
        name: "",
        email: "",
        message: "",
      });

      setFocused({});

    } catch (err) {
      console.error("Basin submit error:", err);

      setSubmitErr(
        "Submission failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
   * RENDER
   * ========================================================= */

  return (
    <section
      id="contact"
      className="relative w-full min-h-screen overflow-hidden flex flex-col"
      style={{
        backgroundColor: "#000000",
      }}
    >
      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <div
        className="
          relative z-10 flex-1 flex flex-col justify-center
          w-full max-w-7xl mx-auto
          px-5 sm:px-8 md:px-12 lg:px-16 xl:px-24
          pt-24 sm:pt-28 md:pt-32 lg:pt-0
          pb-8 sm:pb-10 md:pb-12
        "
      >
        <div
          className="
            grid grid-cols-1 lg:grid-cols-12
            gap-10 sm:gap-12 md:gap-14 lg:gap-16
            items-start w-full
          "
        >
          {/* =================================================
              LEFT COLUMN
          ================================================= */}

          <div className="lg:col-span-5 w-full">
            <div className="max-w-xl">
                <div
              className="flex items-center mb-4 justify-start gap-2 text-sm uppercase tracking-relaxed text-white/90"
            >
              <Sparkle className="h-4 w-4 text-text-white/90" />

              <span>Contact us </span>
            </div>
              <h1
                className="
                  font-decog tracking-wide text-white
                  text-[clamp(30px,8vw,48px)]
                  sm:text-[clamp(34px,5vw,48px)]
                  leading-[1.08]
                "
              >
                Where can intelligent infrastructure take you?
              </h1>

              <p
                className="
                  mt-4 sm:mt-5 md:mt-6
                  text-[14px] sm:text-base md:text-lg lg:text-xl
                  leading-[1.6]
                  font-medium text-white/80
                  max-w-lg
                "
              >
                Tell us about the systems, decisions or environments you want
                to take further.
              </p>
            </div>
          </div>

          {/* =================================================
              RIGHT COLUMN / FORM
          ================================================= */}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="
              lg:col-span-7
              grid grid-cols-1 md:grid-cols-12
              gap-y-7 sm:gap-y-8
              md:gap-x-7 lg:gap-x-8
              items-end w-full
            "
          >
            {/* =================================================
                FIELDS
            ================================================= */}

            <div
              className="
                md:col-span-8
                space-y-6 sm:space-y-7 md:space-y-8
                w-full
              "
            >
              {/* NAME */}

              <Field
                label="Name"
                ruleActive={focused.name}
              >
                <input
                  name="name"
                  type="text"
                  placeholder="Who's reaching out?"
                  className={fieldInput}
                  value={formData.name}
                  onFocus={() => onFocus("name")}
                  onBlur={() => onBlur("name")}
                  onChange={set("name")}
                  autoComplete="name"
                  disabled={success}
                />
              </Field>

              {/* EMAIL */}

              <Field
                label="Work Email"
                err={emailErr}
                ruleActive={focused.email}
              >
                <div className="relative">
                  <AtSign
                    className="
                      absolute left-0 top-1/2
                      -translate-y-1/2
                      text-white/25
                    "
                    size={14}
                  />

                  <input
                    name="email"
                    type="email"
                    placeholder="where we reach you"
                    className={cn(
                      fieldInput,
                      "pl-5"
                    )}
                    value={formData.email}
                    onFocus={() => onFocus("email")}
                    onBlur={() => onBlur("email")}
                    onChange={(e) => {
                      setEmailErr("");
                      set("email")(e);
                    }}
                    autoComplete="email"
                    disabled={success}
                  />
                </div>
              </Field>

              {/* MESSAGE */}

              <Field
                label="What's the play?"
                ruleActive={focused.message}
              >
                <textarea
                  name="message"
                  rows={2}
                  placeholder="Drop your use case, idea, or vibe check us."
                  className={cn(
                    fieldInput,
                    "resize-none min-h-[52px] sm:min-h-[48px]"
                  )}
                  value={formData.message}
                  onFocus={() => onFocus("message")}
                  onBlur={() => onBlur("message")}
                  onChange={set("message")}
                  disabled={success}
                />
              </Field>

              {/* SUBMIT ERROR */}

              {submitErr && (
                <p className="text-[12px] text-red-400/80">
                  {submitErr}
                </p>
              )}
            </div>

            {/* =================================================
                SUBMIT / SUCCESS
            ================================================= */}

            <div
              className="
                md:col-span-4
                flex items-center
                justify-end
                w-full
                md:pb-1
              "
            >
              {success ? (
                /* SUCCESS MESSAGE */
                <div
                  className="
                    flex items-center gap-3
                    text-white
                    animate-[fadeIn_0.4s_ease-out]
                  "
                >
                  <span
                    className="
                      w-10 h-10
                      rounded-full
                      bg-white
                      flex items-center justify-center
                      shrink-0
                    "
                  >
                    <Check
                      size={17}
                      className="text-black"
                      strokeWidth={2.5}
                    />
                  </span>

                  <div className="flex flex-col">
                    <span
                      className="
                        text-[14px]
                        sm:text-[15px]
                        font-semibold
                        text-white
                      "
                    >
                      Message sent successfully
                    </span>

                    <span
                      className="
                        text-[11px]
                        sm:text-[12px]
                        text-white/50
                        mt-0.5
                      "
                    >
                      We'll get back to you soon.
                    </span>
                  </div>
                </div>
              ) : (
                /* SUBMIT BUTTON */
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Submit contact form"
                  className={cn(
                    "group flex items-center justify-center",
                    "h-14 w-14 sm:h-16 sm:w-16",
                    "rounded-full",
                    "bg-gradient-to-b from-[#FFE8A3] via-[#FFCC33] to-[#FFC252]",
                    "shadow-[0_4px_16px_rgba(255,204,51,0.15)]",
                    "transition-all duration-300",

                    loading
                      ? "cursor-default opacity-90"
                      : "hover:-translate-y-px active:translate-y-0"
                  )}
                >
                  <span
                    className="
                      w-9 h-9 sm:w-10 sm:h-10
                      rounded-full
                      bg-white/90
                      flex items-center justify-center
                      transition-transform duration-200
                      group-hover:rotate-[30deg]
                    "
                  >
                    {loading ? (
                      <svg
                        className="animate-spin text-[#7A4E00]"
                        width={14}
                        height={14}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                      </svg>
                    ) : (
                      <ArrowUpRight
                        size={14}
                        className="text-[#7A4E00]"
                      />
                    )}
                  </span>
                </button>
              )}
            </div>
          </form>
        </div>

        {/* =====================================================
            FOOTER ROW
        ===================================================== */}

        <div
          className="
            w-full
            flex justify-center
            mt-12 sm:mt-14 md:mt-16 lg:mt-10
          "
        >
          <div
            className="
              w-full max-w-3xl
              flex flex-col items-center
              gap-6 sm:gap-7
            "
          >
            {/* =================================================
                LOCATION + SOCIAL
            ================================================= */}

            <div
              className="
                flex items-center
                justify-center
                flex-wrap
                gap-3 sm:gap-5
              "
            >
              <p
                className="
                  text-[13px] sm:text-[15px] md:text-[16px]
                  font-semibold text-white/50
                "
              >
                Mumbai, India
              </p>

              {/* =================================================
                  LINKEDIN
              ================================================= */}

              <a
                href="https://www.linkedin.com/company/vynqecircle/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vynqe Circle on LinkedIn"
                className="
                  w-8 h-8 sm:w-9 sm:h-9
                  rounded-full
                  border border-white
                  flex items-center justify-center
                  text-white
                  hover:bg-white hover:text-black
                  transition-all duration-300
                  shrink-0
                "
              >
                <FontAwesomeIcon
                  icon={faLinkedinIn}
                  className="text-[13px] sm:text-[15px]"
                />
              </a>

              {/* =================================================
                  GMAIL
              ================================================= */}

              <a
                href={GMAIL_COMPOSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Email Vynqe"
                className="
                  w-8 h-8 sm:w-9 sm:h-9
                  rounded-full
                  border border-white
                  flex items-center justify-center
                  text-white
                  hover:bg-white hover:text-black
                  transition-all duration-300
                  shrink-0
                "
              >
                <Mail
                  size={14}
                  className="sm:size-[15px]"
                />
              </a>
            </div>

            {/* =================================================
                FOOTER LINKS
            ================================================= */}

            <nav
              className="
                w-full
                flex items-center justify-center
                gap-6 sm:gap-10 md:gap-14
                flex-wrap
              "
            >
              {footerLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="
                    relative
                    text-[13px] sm:text-[14px] md:text-[16px]
                    font-semibold
                    text-white
                    whitespace-nowrap
                    transition-all duration-300

                    after:absolute
                    after:left-0
                    after:-bottom-1
                    after:h-[1px]
                    after:w-0
                    after:bg-white
                    after:transition-all
                    after:duration-300

                    hover:after:w-full
                  "
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* =======================================================
          BOTTOM VYNQE LOGO
      ======================================================= */}

      <div
        className="
          relative
          w-full
          flex justify-center items-start
          overflow-hidden
          mt-4 sm:mt-6 md:mt-8
        "
      >
        <img
          src={vynqeLogo}
          alt="vynqe"
          className="
            block
            w-[100%] sm:w-[125%] md:w-[110%] lg:w-full
            max-w-none
            h-auto
            object-contain
            select-none
            pointer-events-none
            -mb-0 sm:-mb-16 md:-mb-20 lg:-mb-28
          "
          draggable={false}
        />

        {/* GRADIENT SHADOW */}

        <div
          className="
            absolute inset-x-0 bottom-0
            h-[55%]
            pointer-events-none
          "
          style={{
            background:
              "linear-gradient(to top, #000000 0%, rgba(0,0,0,0.85) 25%, rgba(0,0,0,0.60) 60%, rgba(0,0,0,0) 100%)",
          }}
        />
      </div>
    </section>
  );
}