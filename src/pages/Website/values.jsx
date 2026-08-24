"use client";

import React, {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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

import { Squircle } from "@squircle-js/react";

// Assets
import p1 from "../../assets/p1.jpeg";
import p2 from "../../assets/p2.jpeg";
import p3 from "../../assets/p3.jpeg";
import p4 from "../../assets/p4.jpeg";
import p5 from "../../assets/p5.jpeg";
import p6 from "../../assets/p6.jpeg";

gsap.registerPlugin(ScrollTrigger);

/* =========================================================
   RESPONSIVE HOOK
========================================================= */

function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const media = window.matchMedia(query);

    const onChange = () => {
      setMatches(media.matches);
    };

    onChange();

    if (media.addEventListener) {
      media.addEventListener("change", onChange);
    } else {
      media.addListener(onChange);
    }

    return () => {
      if (media.removeEventListener) {
        media.removeEventListener("change", onChange);
      } else {
        media.removeListener(onChange);
      }
    };
  }, [query]);

  return matches;
}

/* =========================================================
   CARD
========================================================= */

const Card = forwardRef(
  ({ customClass, children, ...rest }, ref) => (
    <div
      ref={ref}
      {...rest}
      className={`
        absolute
        top-1/2
        left-1/2
        overflow-visible
        ${customClass ?? ""}
        ${rest.className ?? ""}
      `.trim()}
      style={{
        transformStyle: "preserve-3d",
        willChange: "transform",
        backfaceVisibility: "hidden",
        ...rest.style,
      }}
    >
      <Squircle
        cornerRadius={40}
        cornerSmoothing={1}
        className="h-full w-full shadow-2xl"
        style={{
          display: "block",
        }}
      >
        {children}
      </Squircle>
    </div>
  )
);

Card.displayName = "Card";

/* =========================================================
   CARD SLOT
========================================================= */

const makeSlot = (
  index,
  distanceX,
  distanceY,
  total
) => ({
  x: index * distanceX,
  y: -index * distanceY,
  z: -index * distanceX * 1.5,
  zIndex: total - index,
});

/* =========================================================
   CARD PLACEMENT
========================================================= */

const placeNow = (
  element,
  slot,
  skew
) => {
  if (!element) return;

  gsap.set(element, {
    x: slot.x,
    y: slot.y,
    z: slot.z,

    xPercent: -50,
    yPercent: -50,

    skewY: skew,

    opacity: 1,

    transformOrigin: "center center",

    zIndex: slot.zIndex,

    force3D: true,
  });
};

/* =========================================================
   DESKTOP / TABLET CARD STACK
========================================================= */

const CardSwapScroll = ({
  width = 500,
  height = 500,

  cardDistance = 40,
  verticalDistance = 30,

  skewAmount = 2,

  children,

  scrollTriggerRef,

  swapRef,
}) => {
  const childArr = useMemo(
    () => Children.toArray(children),
    [children]
  );

  const refs = useMemo(
    () =>
      childArr.map(() =>
        React.createRef()
      ),
    [childArr.length]
  );

  /* -------------------------------------------------------
     CURRENT CARD ORDER
     
     order[0] = front card
     order[last] = back card
  ------------------------------------------------------- */

  const order = useRef(
    Array.from(
      { length: childArr.length },
      (_, i) => i
    )
  );

  const isAnimatingRef = useRef(false);

  const autoplayRef = useRef(null);

  const scrollIndexRef = useRef(0);

  /* -------------------------------------------------------
     CONFIG
  ------------------------------------------------------- */

  const config = {
    dropDuration: 0.65,
    moveDuration: 0.7,
    returnDuration: 0.65,

    ease: "power2.inOut",

    autoplayDelay: 3000,
  };

  /* =======================================================
     LAYOUT
  ======================================================= */

  const layoutFromOrder = (
    currentOrder
  ) => {
    const total = refs.length;

    currentOrder.forEach(
      (cardIndex, position) => {
        const element =
          refs[cardIndex]?.current;

        if (!element) return;

        const slot = makeSlot(
          position,
          cardDistance,
          verticalDistance,
          total
        );

        placeNow(
          element,
          slot,
          skewAmount
        );
      }
    );
  };

  /* =======================================================
     NEXT
     
     FRONT CARD -> BACK
  ======================================================= */

  const swap = () => {
    if (isAnimatingRef.current) {
      return;
    }

    if (refs.length < 2) {
      return;
    }

    const currentOrder =
      order.current.slice();

    const front =
      currentOrder[0];

    const rest =
      currentOrder.slice(1);

    const frontElement =
      refs[front]?.current;

    if (!frontElement) {
      return;
    }

    isAnimatingRef.current = true;

    const total = refs.length;

    const timeline =
      gsap.timeline({
        onComplete: () => {
          /*
           * IMPORTANT:
           * Update the order only AFTER
           * the visual animation finishes.
           */
          order.current = [
            ...rest,
            front,
          ];

          isAnimatingRef.current = false;
        },
      });

    /* -----------------------------------------------------
       1. Drop front card
    ----------------------------------------------------- */

    timeline.to(frontElement, {
      y: "+=620",
      opacity: 0,

      duration:
        config.dropDuration,

      ease: config.ease,
    });

    /* -----------------------------------------------------
       2. Move remaining cards forward
    ----------------------------------------------------- */

    rest.forEach(
      (cardIndex, position) => {
        const element =
          refs[cardIndex]?.current;

        if (!element) return;

        const slot = makeSlot(
          position,
          cardDistance,
          verticalDistance,
          total
        );

        timeline.set(
          element,
          {
            zIndex:
              slot.zIndex,
          },
          "<"
        );

        timeline.to(
          element,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,

            duration:
              config.moveDuration,

            ease: config.ease,
          },
          "<"
        );
      }
    );

    /* -----------------------------------------------------
       3. Return old front card to the back
    ----------------------------------------------------- */

    const backSlot =
      makeSlot(
        total - 1,
        cardDistance,
        verticalDistance,
        total
      );

    timeline.set(
      frontElement,
      {
        zIndex:
          backSlot.zIndex,
      }
    );

    timeline.to(
      frontElement,
      {
        x: backSlot.x,
        y: backSlot.y,
        z: backSlot.z,

        opacity: 1,

        duration:
          config.returnDuration,

        ease: config.ease,
      }
    );
  };

  /* =======================================================
     PREVIOUS
     
     BACK CARD -> FRONT
  ======================================================= */

  const swapBack = () => {
    if (isAnimatingRef.current) {
      return;
    }

    if (refs.length < 2) {
      return;
    }

    const currentOrder =
      order.current.slice();

    const last =
      currentOrder[
        currentOrder.length - 1
      ];

    const rest =
      currentOrder.slice(
        0,
        currentOrder.length - 1
      );

    const lastElement =
      refs[last]?.current;

    if (!lastElement) {
      return;
    }

    isAnimatingRef.current = true;

    const total = refs.length;

    /* -----------------------------------------------------
       Put previous card below stack
    ----------------------------------------------------- */

    const lastSlot =
      makeSlot(
        total - 1,
        cardDistance,
        verticalDistance,
        total
      );

    gsap.set(lastElement, {
      x: lastSlot.x,

      y:
        lastSlot.y + 620,

      z: lastSlot.z,

      opacity: 0,

      zIndex: total + 1,

      xPercent: -50,
      yPercent: -50,
    });

    const timeline =
      gsap.timeline({
        onComplete: () => {
          order.current = [
            last,
            ...rest,
          ];

          isAnimatingRef.current = false;
        },
      });

    /* -----------------------------------------------------
       Bring previous card to front
    ----------------------------------------------------- */

    const frontSlot =
      makeSlot(
        0,
        cardDistance,
        verticalDistance,
        total
      );

    timeline.to(
      lastElement,
      {
        x: frontSlot.x,
        y: frontSlot.y,
        z: frontSlot.z,

        opacity: 1,

        duration:
          config.returnDuration,

        ease: config.ease,
      },
      0
    );

    /* -----------------------------------------------------
       Push current cards backwards
    ----------------------------------------------------- */

    rest.forEach(
      (cardIndex, position) => {
        const element =
          refs[cardIndex]?.current;

        if (!element) return;

        const slot =
          makeSlot(
            position + 1,
            cardDistance,
            verticalDistance,
            total
          );

        timeline.set(
          element,
          {
            zIndex:
              slot.zIndex,
          },
          0
        );

        timeline.to(
          element,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,

            duration:
              config.moveDuration,

            ease: config.ease,
          },
          0
        );
      }
    );
  };

  /* =======================================================
     BRING TO FRONT
     
     Clicked mid-stack card jumps straight to the
     front slot. Cards that were ahead of it keep
     their relative order and shift back by one.
  ======================================================= */

  const bringToFront = (
    cardIndex
  ) => {
    if (isAnimatingRef.current) {
      return;
    }

    if (refs.length < 2) {
      return;
    }

    const currentOrder =
      order.current.slice();

    const position =
      currentOrder.indexOf(
        cardIndex
      );

    /*
     * Already the front card,
     * or not part of the stack.
     */
    if (position <= 0) {
      return;
    }

    const clickedElement =
      refs[cardIndex]?.current;

    if (!clickedElement) {
      return;
    }

    const rest =
      currentOrder.filter(
        (index) =>
          index !== cardIndex
      );

    isAnimatingRef.current = true;

    const total = refs.length;

    const timeline =
      gsap.timeline({
        onComplete: () => {
          order.current = [
            cardIndex,
            ...rest,
          ];

          isAnimatingRef.current = false;
        },
      });

    /* -----------------------------------------------------
       Clicked card -> front slot
    ----------------------------------------------------- */

    const frontSlot =
      makeSlot(
        0,
        cardDistance,
        verticalDistance,
        total
      );

    timeline.set(
      clickedElement,
      {
        zIndex: total + 1,
      },
      0
    );

    timeline.to(
      clickedElement,
      {
        x: frontSlot.x,
        y: frontSlot.y,
        z: frontSlot.z,

        opacity: 1,

        duration:
          config.moveDuration,

        ease: config.ease,
      },
      0
    );

    /* -----------------------------------------------------
       Remaining cards shift back by one,
       keeping their relative order.
    ----------------------------------------------------- */

    rest.forEach(
      (index, i) => {
        const element =
          refs[index]?.current;

        if (!element) return;

        const slot =
          makeSlot(
            i + 1,
            cardDistance,
            verticalDistance,
            total
          );

        timeline.set(
          element,
          {
            zIndex:
              slot.zIndex,
          },
          0
        );

        timeline.to(
          element,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,

            duration:
              config.moveDuration,

            ease: config.ease,
          },
          0
        );
      }
    );
  };

  /* =======================================================
     AUTOPLAY
     
     Every 3 seconds.
  ======================================================= */

  const startAutoplay = () => {
    if (autoplayRef.current) {
      clearInterval(
        autoplayRef.current
      );
    }

    autoplayRef.current =
      setInterval(() => {
        swap();
      }, config.autoplayDelay);
  };

  /* =======================================================
     EXPOSE NAVIGATION
  ======================================================= */

  useEffect(() => {
    if (!swapRef) return;

    swapRef.current = {
      swap,
      swapBack,
      bringToFront,
    };

    return () => {
      swapRef.current = null;
    };
  });

  /* =======================================================
     INITIALIZE STACK + AUTOPLAY
  ======================================================= */

  useEffect(() => {
    if (refs.length < 2) {
      return;
    }

    /*
     * Reset order.
     */
    order.current =
      Array.from(
        {
          length:
            refs.length,
        },
        (_, i) => i
      );

    /*
     * Initial positioning.
     */
    layoutFromOrder(
      order.current
    );

    /*
     * Start autoplay.
     */
    startAutoplay();

    return () => {
      if (autoplayRef.current) {
        clearInterval(
          autoplayRef.current
        );

        autoplayRef.current = null;
      }

      gsap.killTweensOf(
        refs
          .map(
            (ref) =>
              ref.current
          )
          .filter(Boolean)
      );
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    refs.length,
    cardDistance,
    verticalDistance,
    skewAmount,
  ]);

  /* =======================================================
     SCROLL CONTROL
     
     Scroll moves the stack forward/backward.
     
     IMPORTANT:
     Scroll no longer manually changes `order`.
     It only calls swap/swapBack.
  ======================================================= */

  useEffect(() => {
    const container =
      scrollTriggerRef?.current;

    if (!container) return;

    if (refs.length < 2) return;

    const trigger =
      ScrollTrigger.create({
        id: "valueScroll",

        trigger: container,

        start: "top 50%",
        end: "bottom 50%",

        onUpdate: (self) => {
          const targetIndex =
            Math.min(
              refs.length - 1,
              Math.floor(
                self.progress *
                  refs.length
              )
            );

          /*
           * Forward scroll
           */
          if (
            targetIndex >
            scrollIndexRef.current
          ) {
            scrollIndexRef.current =
              targetIndex;

            swap();

            return;
          }

          /*
           * Backward scroll
           */
          if (
            targetIndex <
            scrollIndexRef.current
          ) {
            scrollIndexRef.current =
              targetIndex;

            swapBack();
          }
        },

        markers: false,
      });

    return () => {
      trigger.kill();
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    refs.length,
    cardDistance,
    verticalDistance,
    skewAmount,
  ]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className="
        relative
        perspective-[1200px]
      "
      style={{
        width,
        height,
      }}
    >
      {childArr.map(
        (child, index) =>
          isValidElement(child)
            ? cloneElement(
                child,
                {
                  key: index,

                  ref: refs[index],

                  style: {
                    width,
                    height,
                    ...child.props.style,
                  },

                  onClick: (event) => {
                    event.stopPropagation();

                    bringToFront(
                      index
                    );

                    if (
                      child.props.onClick
                    ) {
                      child.props.onClick(
                        event
                      );
                    }
                  },

                  className:
                    "cursor-pointer select-none " +
                    (child.props
                      .className ?? ""),
                }
              )
            : child
      )}
    </div>
  );
};

/* =========================================================
   MOBILE CAROUSEL
========================================================= */

const MobileCarousel = ({
  width = 320,
  height = 360,
  children,
  scrollTriggerRef,
}) => {
  const childArr = useMemo(
    () => Children.toArray(children),
    [children]
  );

  const count =
    childArr.length;

  const [index, setIndex] =
    useState(0);

  const trackRef =
    useRef(null);

  const isDraggingRef =
    useRef(false);

  const startXRef =
    useRef(0);

  const startTimeRef =
    useRef(0);

  const deltaRef =
    useRef(0);

  const clampIndex = (value) => {
    if (count <= 0) return 0;

    return (
      (value + count) %
      count
    );
  };

  const goTo = (next) => {
    setIndex(() =>
      clampIndex(next)
    );
  };

  const next = () => {
    setIndex((prev) =>
      clampIndex(prev + 1)
    );
  };

  const prev = () => {
    setIndex((prev) =>
      clampIndex(prev - 1)
    );
  };

  /* -------------------------------------------------------
     Animate slide
  ------------------------------------------------------- */

  useEffect(() => {
    const element =
      trackRef.current;

    if (!element) return;

    gsap.to(element, {
      x: -index * width,

      duration: 0.8,

      ease: "power2.inOut",
    });
  }, [index, width]);

  const snapBack = () => {
    const element =
      trackRef.current;

    if (!element) return;

    gsap.to(element, {
      x: -index * width,

      duration: 0.5,

      ease: "power2.out",
    });
  };

  /* -------------------------------------------------------
     Drag
  ------------------------------------------------------- */

  const onStart = (
    clientX
  ) => {
    if (count <= 1) return;

    isDraggingRef.current =
      true;

    startXRef.current =
      clientX;

    startTimeRef.current =
      Date.now();

    deltaRef.current = 0;

    gsap.killTweensOf(
      trackRef.current
    );
  };

  const onMove = (
    clientX
  ) => {
    if (
      !isDraggingRef.current
    ) {
      return;
    }

    const dx =
      clientX -
      startXRef.current;

    deltaRef.current = dx;

    const element =
      trackRef.current;

    if (!element) return;

    gsap.set(element, {
      x:
        -index * width +
        dx,
    });
  };

  const onEnd = () => {
    if (
      !isDraggingRef.current
    ) {
      return;
    }

    isDraggingRef.current =
      false;

    const dx =
      deltaRef.current;

    const dt =
      Date.now() -
      startTimeRef.current;

    const velocity =
      dx / dt;

    const threshold =
      Math.min(
        60,
        width * 0.15
      );

    const velocityThreshold =
      0.15;

    if (
      dx < -threshold ||
      velocity <
        -velocityThreshold
    ) {
      setIndex((prev) =>
        clampIndex(prev + 1)
      );
    } else if (
      dx > threshold ||
      velocity >
        velocityThreshold
    ) {
      setIndex((prev) =>
        clampIndex(prev - 1)
      );
    } else {
      snapBack();
    }
  };

  /* -------------------------------------------------------
     Scroll
  ------------------------------------------------------- */

  useEffect(() => {
    const container =
      scrollTriggerRef?.current;

    if (!container) return;

    const trigger =
      ScrollTrigger.create({
        trigger: container,

        start: "top 50%",
        end: "bottom 50%",

        onUpdate: (self) => {
          const cardIndex =
            Math.floor(
              self.progress *
                (count - 1)
            );

          setIndex(
            clampIndex(cardIndex)
          );
        },

        markers: false,
      });

    return () => {
      trigger.kill();
    };
  }, [
    count,
    scrollTriggerRef,
  ]);

  return (
    <div className="w-full">
      {/* NAV */}

      <div className="w-full flex items-center justify-end mb-3">
        <div className="flex items-center gap-2">

          <button
            onClick={(event) => {
              event.stopPropagation();
              prev();
            }}
            aria-label="Previous slide"
            className="
              h-10 w-10
              rounded-full
              bg-white/55
              backdrop-blur-md
              border border-white/70
              shadow-[0_10px_30px_rgba(0,0,0,0.10)]
              hover:bg-white/70
              active:scale-[0.98]
              transition-all
              duration-200
              flex
              items-center
              justify-center
            "
          >
            <ChevronLeft
              size={18}
              className="text-[#121212]/70"
            />
          </button>

          <button
            onClick={(event) => {
              event.stopPropagation();
              next();
            }}
            aria-label="Next slide"
            className="
              h-10 w-10
              rounded-full
              bg-white/55
              backdrop-blur-md
              border border-white/70
              shadow-[0_10px_30px_rgba(0,0,0,0.10)]
              hover:bg-white/70
              active:scale-[0.98]
              transition-all
              duration-200
              flex
              items-center
              justify-center
            "
          >
            <ChevronRight
              size={18}
              className="text-[#121212]/70"
            />
          </button>

        </div>
      </div>

      {/* CAROUSEL */}

      <div
        className="
          relative
          w-full
          touch-pan-y
          select-none
        "
        style={{
          height,
        }}
        onPointerDown={(event) => {
          if (
            event.pointerType ===
              "mouse" &&
            event.button !== 0
          ) {
            return;
          }

          event.currentTarget.setPointerCapture?.(
            event.pointerId
          );

          onStart(
            event.clientX
          );
        }}
        onPointerMove={(event) =>
          onMove(
            event.clientX
          )
        }
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onPointerLeave={() => {
          if (
            isDraggingRef.current
          ) {
            onEnd();
          }
        }}
      >
        <div
          ref={trackRef}
          className="
            absolute
            inset-0
            flex
          "
          style={{
            width:
              width * count,
            height,
          }}
        >
          {childArr.map(
            (child, i) => (
              <div
                key={i}
                style={{
                  width,
                  height,
                }}
                className="shrink-0"
              >
                <Squircle
                  cornerRadius={40}
                  cornerSmoothing={1}
                  className="
                    h-full
                    w-full
                    shadow-2xl
                  "
                  style={{
                    display: "block",
                  }}
                >
                  {child}
                </Squircle>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   VALUE TILE
========================================================= */

const ValueTile = ({
  title,
  desc,
  image,
}) => {
  return (
    <div className="relative h-full w-full overflow-hidden">

      <div
        className="
          absolute
          inset-0
          bg-cover
          bg-center
        "
        style={{
          backgroundImage:
            `url(${image})`,
        }}
      />

      <div
        className="
          absolute
          inset-0
          bg-gradient-to-t
          from-black/50
          to-black/25
        "
      />

      <div
        className="
          relative
          z-10
          h-full
          p-6
          sm:p-8
          md:p-10
          flex
          flex-col
          justify-end
        "
      >
        <h3
          className="
            font-decog
            mt-5
            tracking-wide
            text-white
            text-4xl
            leading-[1.05]
          "
        >
          {title}
        </h3>

        <p
          className="
            mt-3
            text-[14px]
            font-medium
            sm:text-base
            md:text-xl
            leading-relaxed
            text-white/90
          "
        >
          {desc}
        </p>
      </div>
    </div>
  );
};

/* =========================================================
   VALUE SECTION
========================================================= */

export default function Value() {
  const sectionRef =
    useRef(null);

  const containerRef =
    useRef(null);

  const eyebrowRef =
    useRef(null);

  const hRef =
    useRef(null);

  const pRef =
    useRef(null);

  const rightRef =
    useRef(null);

  const cardSwapActionsRef =
    useRef(null);

  const isSmDevice =
    useMediaQuery(
      "(max-width: 639px)"
    );

  const isMd =
    useMediaQuery(
      "(min-width: 640px) and (max-width: 1023px)"
    );

  const swapWidth =
    isSmDevice
      ? 320
      : isMd
      ? 440
      : 550;

  const swapHeight =
    isSmDevice
      ? 360
      : isMd
      ? 380
      : 420;

  const values = [
    {
      Icon: Eye,

      title:
        "Situational Awareness",

      desc:
        "Help systems work with a fuller understanding of what is happening around them.",

      image: p1,
    },

    {
      Icon: Target,

      title:
        "Interoperability",

      desc:
        "Work across different environments without requiring systems to operate the same way.",

      image: p2,
    },

    {
      Icon: Clock,

      title:
        "Across Change",

      desc:
        "Keep relevant information useful as situations, decisions and conditions evolve.",

      image: p3,
    },

    {
      Icon: Zap,

      title:
        "Extensibility",

      desc:
        "Create a foundation that can support different applications, workflows and intelligent systems.",

      image: p4,
    },

    {
      Icon: Sparkles,

      title:
        "Intelligent Actions",

      desc:
        "Help agents and machines respond as situations and dynamics change.",

      image: p5,
    },

    {
      Icon: CheckCircle2,

      title:
        "Adaptability",

      desc:
        "Support changing environments, information and requirements.",

      image: p6,
    },
  ];

  /* =======================================================
     TEXT / SECTION REVEAL
  ======================================================= */

  useEffect(() => {
    const section =
      sectionRef.current;

    if (!section) return;

    const ctx =
      gsap.context(() => {
        const headingEl =
          hRef.current;

        const originalHTML =
          headingEl?.innerHTML ||
          "";

        const split =
          splitHeadingIntoLines(
            headingEl
          );

        gsap.set(
          eyebrowRef.current,
          {
            y: 10,
            opacity: 0,
          }
        );

        gsap.set(
          split.lines,
          {
            yPercent: 110,
            opacity: 0,
          }
        );

        gsap.set(
          pRef.current,
          {
            y: 12,
            opacity: 0,
          }
        );

        if (rightRef.current) {
          gsap.set(
            rightRef.current,
            {
              x: 46,
              y: 10,
              opacity: 0,
              filter:
                "blur(8px)",
              rotate: 0.6,
              transformOrigin:
                "50% 50%",
            }
          );
        }

        const timeline =
          gsap.timeline({
            paused: true,
          });

        timeline
          .to(
            eyebrowRef.current,
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              ease: "power3.out",
            }
          )
          .to(
            split.lines,
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              stagger: 0.085,
            },
            "-=0.25"
          )
          .to(
            pRef.current,
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power3.out",
            },
            "-=0.35"
          )
          .to(
            rightRef.current,
            {
              x: 0,
              y: 0,
              opacity: 1,
              rotate: 0,
              filter:
                "blur(0px)",
              duration: 0.85,
              ease: "power3.out",
            },
            "-=0.35"
          );

        const trigger =
          ScrollTrigger.create({
            trigger: section,

            start: "top 70%",
            end: "bottom 30%",

            once: true,

            onEnter: () =>
              timeline.play(0),
          });

        return () => {
          trigger?.kill();
          timeline?.kill();

          if (headingEl) {
            headingEl.innerHTML =
              originalHTML;
          }
        };
      }, section);

    return () =>
      ctx.revert();
  }, []);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      ref={sectionRef}

      /*
       * IMPORTANT:
       * Header navigation can now use:
       *
       * href="#interface"
       *
       * to scroll directly here.
       */
      id="values"

      className="
        relative
        min-h-screen
        bg-[#F7F5F2]
        px-4
        sm:px-6
        overflow-hidden
        scroll-mt-24
      "
    >
      <div
        ref={containerRef}
        className="
          relative
          z-10
          mx-auto
          w-full
          max-w-7xl
          py-16
          sm:py-20
          md:py-28
        "
      >

        {/* =================================================
            MOBILE
        ================================================= */}

        {isSmDevice ? (
          <div
            className="
              min-h-[calc(100vh-8rem)]
              flex
              flex-col
            "
          >
            <div
              className="
                max-w-xl
                mx-auto
                flex
                flex-col
                items-center
                text-center
              "
            >
                <div
              ref={eyebrowRef}
              className="flex items-center justify-start gap-2 text-sm uppercase tracking-relaxed text-[#121212]/70"
            >
              <Sparkle className="h-4 w-4 text-[#121212]/70" />

              <span>The Values</span>
            </div>
              <h2
                ref={hRef}
                className="
                  font-decog
                  mt-5
                  tracking-wide
                  text-[#121212]
                  text-4xl
                  leading-[1.05]
                "
              >
                Designed for Systems
                That Do Not Stand Still.
              </h2>

              <p
                ref={pRef}
                className="
                  mt-5
                  sm:mt-6
                  text-[14px]
                  font-medium
                  sm:text-base
                  md:text-xl
                  leading-relaxed
                  text-[#121212]/70
                "
              >
                Where information,
                conditions and interactions
                continuously change,
                intelligent systems need
                to keep pace.
              </p>
            </div>

            <div
              className="
                mt-auto
                flex
                justify-center
                pb-2
                w-full
              "
              ref={rightRef}
            >
              <div
                className="
                  flex
                  items-center
                  justify-center
                  w-full
                  h-[520px]
                  px-4
                "
              >
                <MobileCarousel
                  width={swapWidth}
                  height={swapHeight}
                  scrollTriggerRef={
                    containerRef
                  }
                >
                  {values.map(
                    (value, index) => (
                      <div
                        key={index}
                        className="
                          h-full
                          w-full
                        "
                      >
                        <ValueTile
                          {...value}
                        />
                      </div>
                    )
                  )}
                </MobileCarousel>
              </div>
            </div>
          </div>
        ) : (

          /* =================================================
             TABLET / DESKTOP
          ================================================= */

          <div
            className="
              grid
              lg:grid-cols-2
              gap-10
              md:gap-14
              lg:gap-16
              items-center
            "
          >

            {/* LEFT */}

            <div
              className="
                max-w-5xl
                flex
                flex-col
                items-start
                text-left
              "
            >
                <div
              ref={eyebrowRef}
              className="flex items-center justify-start gap-2 text-sm uppercase tracking-relaxed text-[#121212]/70"
            >
              <Sparkle className="h-4 w-4 text-[#121212]/70" />

              <span>The Values</span>
            </div>
              <h2
                ref={hRef}
                className="
                  font-decog
                  mt-5
                  tracking-wide
                  text-[#121212]
                  text-[clamp(28px,4.5vw,48px)]
                  leading-[1.1]
                "
              >
                Designed for Systems
                That Do Not Stand Still.
              </h2>

              <p
                ref={pRef}
                className="
                  mt-5
                  sm:mt-6
                  text-[14px]
                  font-medium
                  sm:text-base
                  md:text-xl
                  leading-relaxed
                  text-[#121212]/70
                "
              >
                Where information,
                conditions and interactions
                continuously change,
                intelligent systems need
                to keep pace.
              </p>
            </div>

            {/* RIGHT */}

            <div
              className="
                relative
                flex
                justify-center
                lg:justify-center
              "
              ref={rightRef}
            >
              <div
                className="
                  w-full
                  flex
                  justify-center
                  lg:justify-center
                "
              >
                <div
                  className="
                    flex
                    flex-col
                    items-center
                  "
                >

                  {/* STACK */}

                  <div
                    className="
                      w-full
                      flex
                      justify-center
                      lg:justify-end
                      items-center
                      h-[520px]
                      sm:h-[620px]
                      md:h-[680px]
                    "
                  >
                    <CardSwapScroll
                      width={swapWidth}
                      height={swapHeight}

                      cardDistance={24}
                      verticalDistance={36}

                      scrollTriggerRef={
                        containerRef
                      }

                      swapRef={
                        cardSwapActionsRef
                      }
                    >
                      {values.map(
                        (value, index) => (
                          <Card key={index}>
                            <ValueTile
                              {...value}
                            />
                          </Card>
                        )
                      )}
                    </CardSwapScroll>
                  </div>

                  {/* NAVIGATION */}

                  <div
                    className="
                      flex
                      items-center
                      gap-2
                    "
                  >
                    {/* PREVIOUS */}

                    <button
                      onClick={() =>
                        cardSwapActionsRef.current?.swapBack()
                      }
                      aria-label="Previous card"
                      className="
                        h-9
                        w-9
                        rounded-full
                        bg-transparent
                        border
                        border-[#121212]/20
                        hover:border-[#121212]/50
                        hover:bg-[#121212]/05
                        active:scale-[0.96]
                        transition-all
                        duration-200
                        flex
                        items-center
                        justify-center
                      "
                    >
                      <ArrowDownLeft
                        size={15}
                        className="
                          text-[#121212]/55
                        "
                      />
                    </button>

                    {/* NEXT */}

                    <button
                      onClick={() =>
                        cardSwapActionsRef.current?.swap()
                      }
                      aria-label="Next card"
                      className="
                        h-9
                        w-9
                        rounded-full
                        bg-transparent
                        border
                        border-[#121212]/20
                        hover:border-[#121212]/50
                        hover:bg-[#121212]/05
                        active:scale-[0.96]
                        transition-all
                        duration-200
                        flex
                        items-center
                        justify-center
                      "
                    >
                      <ArrowUpRight
                        size={15}
                        className="
                          text-[#121212]/55
                        "
                      />
                    </button>
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   HEADING LINE SPLIT
========================================================= */

function splitHeadingIntoLines(
  element
) {
  if (!element) {
    return {
      lines: [],
    };
  }

  const raw =
    element.innerHTML.replace(
      /<br\s*\/?>/gi,
      "[[BR]]"
    );

  const parts =
    raw
      .split("[[BR]]")
      .map((text) =>
        text.trim()
      )
      .filter(Boolean);

  const html =
    parts
      .map(
        (line) => `
          <span style="display:block;">
            <span style="display:block;">
              <span
                class="gsap-line"
                style="
                  display:inline-block;
                  will-change:transform;
                "
              >
                ${line}
              </span>
            </span>
          </span>
        `
      )
      .join(
        '<span style="display:block;height:0.18em;"></span>'
      );

  element.innerHTML = html;

  const lines =
    Array.from(
      element.querySelectorAll(
        ".gsap-line"
      )
    );

  return {
    lines,
  };
}