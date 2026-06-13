"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const ITEM_COUNT = 30;
const Z_GAP = 760;

const TEXTS = [
  "FLIGHTS",
  "VISA",
  "UMRAH",
  "HOTELS",
  "PACKAGES",
  "HOLIDAYS",
  "SUPPORT",
  "KAPSTONE",
  "JOURNEY",
  "GLOBAL"
];

const cards = [
  ["DXB", "Dubai escapes", "Flights, hotels, visa assistance"],
  ["JED", "Umrah travel", "Stay, transfers, ziyarat support"],
  ["MLE", "Island holidays", "Resorts, speedboats, honeymoon plans"],
  ["IST", "Turkey tours", "Cappadocia, Istanbul, guided routes"],
  ["KUL", "Malaysia breaks", "City stays, family packages, transfers"],
  ["GLOBAL", "Custom planning", "Built around dates, budget, and style"],
  ["BKK", "Thailand routes", "Island hopping, city stays, transfers"],
  ["SIN", "Singapore stopovers", "Family stays, attractions, city planning"],
  ["DOH", "Qatar breaks", "Stopover hotels, tours, premium support"],
  ["COK", "Kerala departures", "Fare help, documents, traveler care"]
];

type TunnelItem = {
  id: string;
  type: "text" | "card" | "star";
  x: number;
  y: number;
  z: number;
  rot: number;
  label?: string;
  code?: string;
  title?: string;
  copy?: string;
};

function seeded(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export default function PrelaunchScrollTunnel() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<Array<HTMLDivElement | null>>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const velocityRef = useRef(0);
  const lastScrollRef = useRef(0);
  const lastReadoutRef = useRef(0);
  const scrollRef = useRef(0);
  const targetScrollRef = useRef(0);
  const touchYRef = useRef<number | null>(null);
  const [readout, setReadout] = useState({ progress: 0, velocity: "0.00" });

  const scrollToTop = () => {
    document.getElementById("launch-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const items = useMemo<TunnelItem[]>(() => {
    const tunnelItems: TunnelItem[] = [];

    for (let index = 0; index < ITEM_COUNT; index += 1) {
      if (index % 4 === 0) {
        tunnelItems.push({
          id: `text-${index}`,
          type: "text",
          x: index % 8 === 0 ? -120 : 120,
          y: index % 8 === 0 ? -80 : 80,
          z: -index * Z_GAP,
          rot: index % 8 === 0 ? -3 : 3,
          label: TEXTS[index % TEXTS.length]
        });
      } else {
        const card = cards[index % cards.length];
        const angle = (index / ITEM_COUNT) * Math.PI * 8;

        tunnelItems.push({
          id: `card-${index}`,
          type: "card",
          x: Math.cos(angle) * 430,
          y: Math.sin(angle) * 280,
          z: -index * Z_GAP,
          rot: (seeded(index) - 0.5) * 18,
          code: card[0],
          title: card[1],
          copy: card[2]
        });
      }
    }

    for (let index = 0; index < 190; index += 1) {
      tunnelItems.push({
        id: `star-${index}`,
        type: "star",
        x: (seeded(index + 100) - 0.5) * 2600,
        y: (seeded(index + 300) - 0.5) * 1800,
        z: -seeded(index + 500) * ITEM_COUNT * Z_GAP,
        rot: 0
      });
    }

    return tunnelItems;
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const world = worldRef.current;
    const viewport = viewportRef.current;

    if (!section || !world || !viewport) {
      return;
    }

    let frame = 0;
    let previousTime = performance.now();
    const loopSize = ITEM_COUNT * Z_GAP;

    const onMouseMove = (event: MouseEvent) => {
      mouseRef.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      targetScrollRef.current += event.deltaY * 1.15;
    };

    const onTouchStart = (event: TouchEvent) => {
      touchYRef.current = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (touchYRef.current === null) {
        return;
      }

      event.preventDefault();
      const nextY = event.touches[0]?.clientY ?? touchYRef.current;
      targetScrollRef.current += (touchYRef.current - nextY) * 3;
      touchYRef.current = nextY;
    };

    const onTouchEnd = () => {
      touchYRef.current = null;
    };

    const render = (time: number) => {
      const delta = Math.max(time - previousTime, 16);
      scrollRef.current += (targetScrollRef.current - scrollRef.current) * 0.08;
      const localScroll = scrollRef.current;
      const rawVelocity = (localScroll - lastScrollRef.current) / delta;
      const normalized = ((localScroll % loopSize) + loopSize) % loopSize;
      const progress = normalized / loopSize;

      previousTime = time;
      lastScrollRef.current = localScroll;
      velocityRef.current += (rawVelocity - velocityRef.current) * 0.12;

      const velocity = velocityRef.current;
      const tiltX = mouseRef.current.y * 4 - velocity * 4;
      const tiltY = mouseRef.current.x * 5;
      world.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      viewport.style.perspective = `${Math.max(520, 1050 - Math.abs(velocity) * 1400)}px`;

      items.forEach((item, index) => {
        const element = itemsRef.current[index];
        if (!element) {
          return;
        }

        let z = item.z + localScroll * 1.25;
        z = ((z % loopSize) + loopSize) % loopSize;
        if (z > 520) {
          z -= loopSize;
        }

        let opacity = 1;
        if (z < -5600) {
          opacity = 0;
        } else if (z < -4200) {
          opacity = (z + 5600) / 1400;
        } else if (z > 120 && item.type !== "star") {
          opacity = 1 - (z - 120) / 420;
        }

        element.style.opacity = `${Math.max(0, Math.min(1, opacity))}`;

        if (opacity > 0) {
          const float = Math.sin(time * 0.001 + item.x) * 8;
          const stretch = item.type === "star" ? Math.min(9, 1 + Math.abs(velocity) * 8) : 1;
          element.style.transform = `translate3d(${item.x}px, ${item.y}px, ${z}px) rotateZ(${
            item.rot
          }deg) rotateY(${item.type === "card" ? float : 0}deg) scale3d(1,1,${stretch})`;
          element.style.textShadow = "none";
        }
      });

      if (time - lastReadoutRef.current > 140) {
        lastReadoutRef.current = time;
        setReadout({
          progress: Math.round(progress * 100),
          velocity: Math.abs(velocity * 100).toFixed(2)
        });
      }

      frame = window.requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove);
    section.addEventListener("wheel", onWheel, { passive: false });
    section.addEventListener("touchstart", onTouchStart, { passive: true });
    section.addEventListener("touchmove", onTouchMove, { passive: false });
    section.addEventListener("touchend", onTouchEnd);
    section.addEventListener("touchcancel", onTouchEnd);
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMouseMove);
      section.removeEventListener("wheel", onWheel);
      section.removeEventListener("touchstart", onTouchStart);
      section.removeEventListener("touchmove", onTouchMove);
      section.removeEventListener("touchend", onTouchEnd);
      section.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [items]);

  return (
    <section id="launch-preview" ref={sectionRef} className="prelaunch-tunnel relative h-screen touch-none bg-[#03070f]">
      <div className="h-screen overflow-hidden">
        <div className="prelaunch-scanlines" />
        <div className="prelaunch-vignette" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[25] h-36 bg-gradient-to-b from-[#03070f] via-[#03070f]/95 to-transparent" />
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 font-mono text-[10px] uppercase tracking-[0.24em] text-white/55 sm:p-8">
          <div />
          <div className="hidden origin-left rotate-180 [writing-mode:vertical-rl] sm:block">
            Travel velocity <strong className="text-kapstone-cyan">{readout.velocity}</strong>
          </div>
          <div className="flex items-center gap-4">
            <span>Flights / Visa / Holidays</span>
            <span className="h-px flex-1 bg-white/20" />
            <span>Opening soon</span>
          </div>
        </div>

        <div className="pointer-events-none absolute left-5 top-28 z-30 max-w-lg sm:left-10">
          <p className="mb-4 inline-flex rounded-full border border-kapstone-cyan/30 bg-kapstone-cyan/10 px-4 py-2 text-xs font-black uppercase tracking-[0.26em] text-kapstone-cyan">
            Launch preview
          </p>
          <h2 className="font-display text-3xl font-black leading-none text-white sm:text-5xl">Travel plans moving into view.</h2>
        </div>

        <a
          href="#launch-top"
          onClick={scrollToTop}
          className="absolute bottom-20 right-5 z-30 inline-flex items-center gap-3 rounded-full border border-kapstone-cyan/35 bg-[#03070f]/80 px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-slate-100 shadow-[0_0_32px_rgba(103,232,249,0.14)] backdrop-blur-xl transition hover:border-kapstone-cyan/70 hover:bg-kapstone-cyan/10 sm:bottom-24 sm:right-8"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#03070f]">
            <ArrowUp className="h-4 w-4" />
          </span>
          Top
        </a>

        <div ref={viewportRef} className="prelaunch-viewport">
          <div ref={worldRef} className="prelaunch-world">
            {items.map((item, index) => (
              <div
                key={item.id}
                ref={(element) => {
                  itemsRef.current[index] = element;
                }}
                className="prelaunch-item"
              >
                {item.type === "text" ? (
                  <div className="prelaunch-big-text">{item.label}</div>
                ) : item.type === "card" ? (
                  <div className="prelaunch-card">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-kapstone-orange">
                        {item.code}
                      </span>
                      <span className="h-2.5 w-2.5 bg-kapstone-cyan" />
                    </div>
                    <div>
                      <h3 className="font-display text-3xl font-black leading-none text-white">{item.title}</h3>
                      <p className="mt-4 text-sm leading-6 text-slate-300">{item.copy}</p>
                    </div>
                    <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                      <span>Kapstone</span>
                      <span>Opening soon</span>
                    </div>
                  </div>
                ) : (
                  <span className="prelaunch-star" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
