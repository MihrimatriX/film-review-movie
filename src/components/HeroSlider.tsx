"use client";

import { DragScroll } from "@/components/DragScroll";
import type { HeroSlide } from "@/lib/home-hero";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "@/components/SiteImage";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const TAG_PALETTE = [
  "bg-sky-600/90",
  "bg-amber-600/90",
  "bg-emerald-600/90",
  "bg-orange-600/90",
  "bg-violet-600/90",
];

export function HeroSlider({
  slides,
  followUs,
  socialHint,
  trending,
  sliderEmpty,
}: {
  slides: HeroSlide[];
  followUs: string;
  socialHint: string;
  trending: string;
  sliderEmpty: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  /**
   * 3D coverflow: her kart, kaydırma alanının merkezine uzaklığına göre Y ekseninde
   * döner ve derinliğe itilir; merkezdeki kartın posteri arka planı boyar.
   */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const tr = track.getBoundingClientRect();
      const center = tr.left + tr.width / 2;
      const half = tr.width / 2 || 1;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      track.querySelectorAll<HTMLElement>(".hero-slide-3d").forEach((el, i) => {
        const card = el.parentElement;
        if (!card) return;
        const r = card.getBoundingClientRect();
        const d = (r.left + r.width / 2 - center) / half;
        const abs = Math.abs(d);
        if (abs < bestDist) {
          bestDist = abs;
          best = i;
        }
        if (reduced) return;
        const c = Math.max(-1.3, Math.min(1.3, d));
        el.style.transform = `perspective(1100px) rotateY(${(-c * 26).toFixed(2)}deg) translateZ(${(-Math.abs(c) * 70).toFixed(1)}px)`;
        el.style.filter = `brightness(${(1 - Math.min(abs, 1.2) * 0.32).toFixed(3)}) saturate(${(1 - Math.min(abs, 1) * 0.25).toFixed(3)})`;
      });
      setActive(best);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    track.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [slides.length]);

  const ambient = slides[active] ?? slides[0];

  useGSAP(
    () => {
      if (headlineRef.current) {
        gsap.from(headlineRef.current.children, {
          opacity: 0,
          y: 18,
          duration: 0.52,
          stagger: 0.09,
          ease: "back.out(1.2)",
        });
      }
      const cards = trackRef.current?.querySelectorAll(".hero-slide-card");
      if (cards?.length) {
        gsap.from(cards, {
          opacity: 0,
          x: 52,
          rotation: 1.8,
          transformOrigin: "50% 50%",
          duration: 0.64,
          stagger: 0.095,
          ease: "back.out(1.12)",
          delay: 0.12,
        });
      }
    },
    { scope: sectionRef, dependencies: [slides.length] },
  );

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const cards = track.querySelectorAll(".hero-slide-card");
      const cleanups: Array<() => void> = [];
      cards.forEach((card) => {
        const inner = card.querySelector(".hero-slide-elevate");
        if (!inner) return;
        const enter = () => {
          gsap.to(inner, {
            y: -8,
            scale: 1.04,
            duration: 0.42,
            ease: "back.out(1.55)",
          });
        };
        const leave = () => {
          gsap.to(inner, {
            y: 0,
            scale: 1,
            duration: 0.48,
            ease: "power3.out",
          });
        };
        card.addEventListener("mouseenter", enter);
        card.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          card.removeEventListener("mouseenter", enter);
          card.removeEventListener("mouseleave", leave);
        });
      });
      return () => cleanups.forEach((fn) => fn());
    },
    { scope: sectionRef, dependencies: [slides.length] },
  );

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden border-b border-[var(--cv-border)] bg-[var(--cv-mid)] py-8"
    >
      {ambient ? (
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <Image
            key={ambient.key}
            src={ambient.src}
            alt=""
            fill
            sizes="240px"
            className="hero-ambient scale-125 object-cover opacity-30 blur-3xl saturate-150"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[color-mix(in_srgb,var(--cv-mid)_40%,transparent)] via-transparent to-[var(--cv-mid)]" />
        </div>
      ) : null}
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div
          ref={headlineRef}
          className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-[var(--cv-muted)]">
            <span className="text-[var(--cv-accent)]">{followUs}</span>{" "}
            {socialHint}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--cv-muted)]">
            {trending}
          </p>
        </div>
        <DragScroll
          ref={trackRef}
          className="flex gap-4 overflow-x-auto px-1 pb-4 pt-2"
        >
          {slides.length === 0 && (
            <p className="py-6 text-sm text-[var(--cv-muted)]">{sliderEmpty}</p>
          )}
          {slides.map((s, i) => (
            <div
              key={s.key}
              className="hero-slide-card relative w-[200px] shrink-0 md:w-[240px]"
            >
              <div className="hero-slide-3d will-change-transform">
                <div
                  className={`hero-slide-elevate relative aspect-[285/437] overflow-hidden rounded-md will-change-transform transition-shadow duration-500 ${
                    i === active
                      ? "shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85),0_0_0_1px_color-mix(in_srgb,var(--cv-accent)_45%,transparent)]"
                      : "shadow-[0_14px_30px_-16px_rgba(0,0,0,0.7)]"
                  }`}
                >
                  <Image
                    src={s.src}
                    alt={s.title}
                    fill
                    className="object-cover"
                    sizes="240px"
                    priority={i < 5}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--cv-hero-scrim-from)] to-transparent p-3 pt-16">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase text-white ${TAG_PALETTE[i % TAG_PALETTE.length]}`}
                    >
                      {s.tag}
                    </span>
                    <h2 className="mt-2 font-[family-name:var(--font-dosis)] text-lg font-bold text-[var(--cv-heading)]">
                      <Link
                        href={s.href}
                        className="hover:text-[var(--cv-accent)]"
                      >
                        {s.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-[var(--cv-accent)]">
                      ★{" "}
                      <span className="text-[var(--cv-heading)]">
                        {s.rating}
                      </span>
                      <span className="text-[var(--cv-muted)]"> /10</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </DragScroll>
      </div>
    </section>
  );
}
