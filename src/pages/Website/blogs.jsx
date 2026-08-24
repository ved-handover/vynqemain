import React, { useState, useMemo } from "react";
import Header from "./header";
import { Home } from "lucide-react";

// Local Images
import blog1 from "../../assets/blog1.jpeg";
import blog2 from "../../assets/blog2.jpeg";
import blog3 from "../../assets/blog3.jpeg";
import Contact from "./contact.jsx";
import heroImage from "../../assets/bloghero.png";

export default function VynqeBlog() {
  const [menuOpen, setMenuOpen] = useState(false);

  const nav = useMemo(
    () => [
      { label: "Gap", href: "/#problem" },
      { label: "Solution", href: "/#solution" },
      { label: "Values", href: "/#values" },
      { label: "Kynos", href: "/#kynos" },
      { label: "About", href: "/#about" },
      { label: "Contact", href: "/#contact" },
    ],
    []
  );

  const articles = useMemo(
    () => [
      {
        category: "TECHNOLOGY",
        title: "How Apps Talk",
        subtitle:
          "The technology behind the messages, calls, and notifications you use every day.",
        date: "March 16, 2026",
        read: "8 min read",
        href: "/blogs/cpaas",
        image: blog1,
      },
      {
        category: "STRATEGY",
        title: "Why Customers Leave",
        subtitle:
          "Why customers stop using a product and what businesses can do before it's too late.",
        date: "April 9, 2026",
        read: "9 min read",
        href: "/blogs/churn",
        image: blog2,
      },
      {
        category: "TECHNOLOGY",
        title: "The Rise of Machine-to-Machine Payments",
        subtitle:
          "How autonomous software is learning to exchange value and why the internet needs a native payment protocol.",
        date: "April 28, 2026",
        read: "9 min read",
        href: "/blogs/m2m-payments",
        image: blog3, // Temporary until blog3.jpeg is ready
      },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-white text-[#121212]">
      <Header
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        nav={nav}
      />

      {/* HERO */}
      <div className="max-w-[1200px] w-full mx-auto px-6 pt-24 md:pt-28">
        <div
  className="relative rounded-[28px] overflow-hidden px-6 py-12 md:py-20 text-center"
  style={{
    backgroundImage: `url(${heroImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  }}
>
        
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/20" />

          {/* Content */}
          <div className="relative z-10">
            <h1 className="text-[40px] md:text-[64px] leading-[1.08] tracking-tight max-w-[820px] mx-auto text-white font-semibold">
              Beyond the
              <br />
              obvious.
            </h1>

            <p className="text-white/80 text-base md:text-lg max-w-[560px] mx-auto mt-6">
              Perspectives on building better decisions through enduring
              context.
            </p>
          </div>
        </div>
      </div>

      {/* BODY */}
         {/* BODY */}
      <div className="max-w-[1200px] mx-auto px-6 py-16 grid md:grid-cols-[220px_1fr] gap-12 md:gap-16">
        {/* Sidebar */}
        <div>
          <h2 className="text-[24px] font-semibold md:text-[28px] leading-tight">
            Dive in by topic,
            <br />
            or read what's new.
          </h2>
        </div>

        {/* Articles */}
        <div>
          <div className="border-b border-black/10 pb-4 mb-8">
            <span className="text-[16px] font-light">Latest</span>
          </div>

          <div className="grid sm:grid-cols-3 gap-10">
            {articles.map((article) => (
              <a
                key={article.href}
                href={article.href}
                className="group flex flex-col"
              >
                <div className="h-[210px] rounded-xl overflow-hidden mb-5">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full border-b object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <h3 className="text-[22px] leading-snug mb-2 group-hover:underline font-semibold">
                  {article.title}
                </h3>

                <p className="text-gray-500 text-[14px] leading-relaxed line-clamp-2 mb-4">
                  {article.subtitle}
                </p>

                <div className="flex items-center gap-2 text-xs text-gray-400 mt-auto">
                  <span>{article.date}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300" />
                  <span>{article.read}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <Contact />
    </div>
  );
}