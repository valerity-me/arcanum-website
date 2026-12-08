"use client";

import { useEffect, useRef, useState } from "react";
import AppStoreBadge from "./AppStoreBadge";
import GooglePlayBadge from "./GooglePlayBadge";

// Hero film: an evening with the diary (loop, 7 s, no sound), in a wide cut
// for desktop and a vertical cut for phones. Only one of them is loaded.
// The vertical cut is a light 1080p encode (about 1.4 MB, for mobile data); the
// full-size original, public/video/hero-v.mp4, is kept but no longer used. The
// earlier still, public/hero-diary.webp, is kept but no longer used either.
const HERO = {
  wide: { src: "/video/hero-h.mp4", poster: "/video/hero-h-poster.webp" },
  vertical: { src: "/video/hero-v-1080.mp4", poster: "/video/hero-v-poster.webp" },
} as const;
type Film = keyof typeof HERO;

export default function CinematicHero() {
  // Which cut to load is decided in the browser (the page is static), by the
  // same breakpoint the layout uses. Until then the poster stands in.
  const [film, setFilm] = useState<Film | null>(null);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const pick = () => {
      setPlaying(false);
      setFilm(mq.matches ? "vertical" : "wide");
    };
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);
  // React sets "muted" after inserting the element, which some browsers take
  // as a video with sound and refuse to autoplay: start it by hand.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {
      /* the poster stays */
    });
  }, [film]);

  // Robust mobile viewport height: CSS vh/svh/dvh units are inconsistent
  // across Safari versions (some don't account for the floating toolbar, some
  // leave a dead gap above its own chrome). window.innerHeight always matches
  // the real, currently-visible area, in every browser. We mirror it into a
  // CSS var and use that instead of relying on any viewport unit.
  useEffect(() => {
    const setRealVh = () => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty("--real-vh", `${h}px`);
    };
    setRealVh();
    window.addEventListener("resize", setRealVh);
    window.addEventListener("orientationchange", setRealVh);
    window.visualViewport?.addEventListener("resize", setRealVh);
    return () => {
      window.removeEventListener("resize", setRealVh);
      window.removeEventListener("orientationchange", setRealVh);
      window.visualViewport?.removeEventListener("resize", setRealVh);
    };
  }, []);

  return (
    <div
      className="hero-viewport relative w-full overflow-hidden bg-black font-body text-paper"
    >
      {/* Mobile-only ambient glow behind the figure */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(106,46,230,0.20),transparent_60%)] sm:hidden"
        aria-hidden
      />

      {/* Hero scene: a looping film of an evening with the diary. Mobile: the
          vertical cut in a frame above the text. Desktop: the wide cut, full
          bleed, the figure on the right. The poster (its first frame) shows at
          once and the film fades in over it once it plays. Edges melt into the
          black page through gradients: a CSS mask on <video> fails in Safari. */}
      <div className="pointer-events-none absolute inset-x-0 top-10 z-0 h-[56%] sm:inset-0 sm:h-full">
        <picture>
          <source media="(max-width: 639px)" srcSet={HERO.vertical.poster} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO.wide.poster}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[50%_62%] sm:object-[72%_50%]"
          />
        </picture>
        {film && (
          <video
            ref={videoRef}
            key={film}
            src={HERO[film].src}
            poster={HERO[film].poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            onPlaying={() => setPlaying(true)}
            className={`absolute inset-0 h-full w-full object-cover object-[50%_62%] transition-opacity duration-700 sm:object-[72%_50%] ${playing ? "opacity-100" : "opacity-0"}`}
          />
        )}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black to-transparent sm:h-24 sm:from-black/50" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black to-transparent sm:h-1/4" />
      </div>

      {/* Desktop: a soft shade on the left keeps the text readable when a
          narrow window pulls the figure toward it. */}
      <div
        className="pointer-events-none absolute inset-0 z-0 hidden bg-gradient-to-r from-black/70 via-black/20 to-transparent sm:block"
        aria-hidden
      />

      {/* Foreground column */}
      <div className="relative z-10 flex h-full flex-col">
        {/* Navbar — wordmark only, set in the brand display face */}
        <nav className="relative z-50 flex items-center justify-between px-4 py-4 sm:px-6 md:px-12 md:py-6">
          <div className="flex h-8 items-center md:h-10">
            <span className="font-display text-2xl font-medium tracking-[0.02em] md:text-3xl">
              Arcanum
            </span>
          </div>
        </nav>

        {/* Hero content */}
        <div className="z-10 flex flex-1 flex-col justify-end px-4 pb-24 sm:px-6 sm:pb-24 md:px-12 md:pb-28">
          {/* One entrance for the whole block: a short fade and rise. */}
          <div className="animate-fade-rise max-w-3xl" style={{ animationDelay: "150ms" }}>
            {/* Title */}
            {/* Line breaks follow the meaning: "ten seconds a day" never splits,
                and from sm up each half of the sentence gets its own line. */}
            <h1 className="mb-3 font-display text-[40px] font-medium leading-[1.05] sm:mb-4 sm:text-6xl md:mb-6 md:text-7xl">
              Untangle <span className="whitespace-nowrap">your thoughts,</span>
              <br className="hidden sm:inline" />{" "}
              <span className="whitespace-nowrap">ten seconds a day</span>
            </h1>

            {/* Description */}
            <p className="mb-6 max-w-xl text-base text-muted sm:text-lg md:mb-10 md:text-xl">
              Write a line about your day. Arcanum notices what lifts you and what drains you, and turns your weeks into a book about you.
            </p>

            {/* App store badges */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <AppStoreBadge href={null} />
              <GooglePlayBadge href={null} />
            </div>
          </div>
        </div>

        {/* Legal footer: pinned close to the true bottom edge, independent of the
            title/description/badges above (which bottom-align as their own
            block). `env(safe-area-inset-bottom)` keeps it clear of the home
            indicator bar on notched iPhones. */}
        <div
          className="animate-fade-rise absolute inset-x-0 bottom-0 z-10 flex flex-col px-4 text-xs text-muted sm:px-6 md:px-12"
          style={{
            animationDelay: "300ms",
            paddingBottom: "max(0.875rem, env(safe-area-inset-bottom))",
          }}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a href="/privacy/" className="cursor-pointer transition-colors hover:text-paper">
              Privacy Policy
            </a>
            <a href="/terms/" className="cursor-pointer transition-colors hover:text-paper">
              Terms of Use
            </a>
            <a
              href="mailto:support@arcanum.garden"
              className="cursor-pointer transition-colors hover:text-paper"
            >
              support@arcanum.garden
            </a>
          </div>
          <p className="mt-2 max-w-2xl text-[11px] leading-relaxed text-muted">
            © {new Date().getFullYear()} VO Digital — a sole proprietorship registered in the
            Republic of Kazakhstan. For entertainment and self-reflection.
          </p>
        </div>
      </div>
    </div>
  );
}
