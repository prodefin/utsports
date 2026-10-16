"use client"
import Link from "next/link";
import { Barlow_Condensed, Inter } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import CTABanner from "@/public/images/ctabanner.svg";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export function CTASection() {
  return (
    <section className="relative isolate flex min-h-[560px] w-full items-start justify-center overflow-hidden bg-sky-400 px-5 pb-24 pt-16 text-center sm:min-h-[650px] sm:px-8 sm:pt-20 lg:min-h-[760px] lg:pt-24">
      {/* Replace this path with your existing CTA background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 w-[105%] -ml-2 h-[80vh] bg-cover bg-center"
        style={{
          backgroundImage: `url('${CTABanner.src}')`,
        }}
      />

    
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <p
          className={`${inter.className} mb-5 mt-15 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/90 sm:text-xs`}
        >
          UTsports 
        </p>

        <h2
          className={`${barlow.className} max-w-4xl text-5xl font-bold uppercase leading-[0.94] tracking-tight text-white sm:text-6xl md:text-6xl lg:text-6xl`}
        >
          Gear Up for Greatness.
          <br className="hidden sm:block" /> Own Every Moment.
        </h2>

        <p
          className={`${inter.className} mx-auto max-w-sm mt-4 sm:max-w-xl text-sm leading-6 text-white/95 sm:mt-7 sm:text-base sm:leading-7`}
        >
          Discover premium cricket gear from trusted brands, ready for your
          next match.
        </p>

        
<Link
  href="/products"
  className={`${barlow.className} cta-chrome-button group relative mt-5 inline-flex  items-center justify-center gap-3 overflow-hidden rounded-full px-6 py-3 text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.16em] text-white sm:px-7`}
>
  {/* Glass and metallic surface */}
  <span aria-hidden="true" className="cta-chrome-surface" />

  {/* Moving silver reflection */}
  <span aria-hidden="true" className="cta-chrome-shine" />

  {/* Fine inner rim */}
  <span aria-hidden="true" className="cta-chrome-rim" />

  <span className="relative z-10">Shop Now</span>

 
</Link>

<style jsx>{`
  .cta-chrome-button {
    isolation: isolate;
    background: #100d0f;
    border: 1px solid rgba(255, 255, 255, 0.5);
    box-shadow:
      0 2px 0 rgba(255, 255, 255, 0.16) inset,
      0 -3px 0 rgba(0, 0, 0, 0.6) inset,
      0 5px 0 #310c11,
      0 8px 18px rgba(0, 0, 0, 0.22),
      0 12px 30px rgba(135, 12, 27, 0.3);
    transition:
      transform 300ms ease,
      box-shadow 300ms ease,
      border-color 300ms ease;
  }

  .cta-chrome-surface {
    position: absolute;
    z-index: -2;
    inset: 0;
    border-radius: inherit;
    background:
      radial-gradient(
        ellipse at 50% 0%,
        rgba(255, 255, 255, 0.2),
        transparent 55%
      ),
      linear-gradient(
        135deg,
        #343034 0%,
        #151215 34%,
        #570e19 68%,
        #190c10 100%
      );
  }

  .cta-chrome-rim {
    position: absolute;
    z-index: -1;
    inset: 1px;
    border-radius: inherit;
    border: 1px solid rgba(255, 255, 255, 0.12);
    pointer-events: none;
  }

  .cta-chrome-shine {
    position: absolute;
    inset: -50% auto -50% -45%;
    width: 32%;
    transform: skewX(-22deg);
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.05) 20%,
      rgba(225, 232, 240, 0.62) 50%,
      rgba(255, 255, 255, 0.08) 80%,
      transparent
    );
    filter: blur(1px);
    pointer-events: none;
    transition: left 650ms cubic-bezier(0.2, 0.7, 0.2, 1);
  }

  .cta-chrome-button:hover {
    transform: translateY(-2px);
    border-color: rgba(230, 235, 245, 0.9);
    box-shadow:
      0 2px 0 rgba(255, 255, 255, 0.24) inset,
      0 -3px 0 rgba(0, 0, 0, 0.6) inset,
      0 5px 0 #460b13,
      0 10px 24px rgba(0, 0, 0, 0.25),
      0 14px 36px rgba(174, 20, 40, 0.48),
      0 0 18px rgba(218, 224, 235, 0.16);
  }

  .cta-chrome-button:hover .cta-chrome-shine {
    left: 125%;
  }

  .cta-chrome-button:active {
    transform: translateY(2px);
    box-shadow:
      0 1px 0 rgba(255, 255, 255, 0.12) inset,
      0 2px 0 #310c11,
      0 4px 12px rgba(0, 0, 0, 0.25);
  }

  @media (prefers-reduced-motion: reduce) {
    .cta-chrome-button,
    .cta-chrome-shine {
      transition: none;
    }
  }
`}</style>

  </div>

    </section>
  );
}
