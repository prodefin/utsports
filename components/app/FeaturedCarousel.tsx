
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { Barlow_Condensed, Inter } from "next/font/google";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FEATURED_PRODUCTS_QUERYResult } from "@/sanity.types";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

interface FeaturedCarouselProps {
  products: FEATURED_PRODUCTS_QUERYResult;
}

const SLIDE_DURATION = 6000;

const HERO_SLIDES = [
  {
    image: "/images/cricketbanner.png",
    title: "OWN THE CREASE",
    subtitle: "Find your edge. Play your shot.",
    href: "/categories/cricket-bats",
  },
  {
    image: "/images/banner2.png",
    title: "MADE FOR THE GAME",
    subtitle: "Your next innings starts here.",
    href: "/categories/cricket-equipment",
  },
  
];

export function FeaturedCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => {
    if (!api) return;

    const updateSlide = () => {
      setCurrent(api.selectedScrollSnap() % HERO_SLIDES.length);
      setProgressKey((key) => key + 1);
    };

    updateSlide();
    api.on("select", updateSlide);

    return () => {
      api.off("select", updateSlide);
    };
  }, [api]);

  const scrollTo = useCallback(
    (index: number) => api?.scrollTo(index),
    [api],
  );

  const toggleAutoplay = useCallback(() => {
    const autoplay = api?.plugins()?.autoplay;
    if (!autoplay) return;

    if (autoplay.isPlaying()) {
      autoplay.stop();
      setIsPlaying(false);
    } else {
      autoplay.play();
      setIsPlaying(true);
      setProgressKey((key) => key + 1);
    }
  }, [api]);



  return (
    <section
      aria-label="Featured cricket categories"
      className="w-full bg-white"
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true, align: "start" }}
        plugins={[
          Autoplay({
            delay: SLIDE_DURATION,
            stopOnInteraction: false,
            stopOnMouseEnter: false,
          }),
        ]}
        className="relative w-full"
      >
        <CarouselContent className="ml-0">
          {HERO_SLIDES.map((slide) => (
            <CarouselItem key={slide.title} className="pl-0">
              <article className="relative isolate h-[60vh] lg:h-[95vh]  max-h-[1000px] overflow-hidden bg-neutral-900 text-white">
                <Image
                  src={slide.image}
                  alt="Cricket action in a stadium"
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-center"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-black/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/60 via-black/15 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-[10%] z-10 flex flex-col items-center px-5 text-center sm:bottom-[10%]">
                  <h2 className={`${barlowCondensed.className} text-3xl font-bold uppercase leading-none tracking-tight sm:text-5xl md:text-5xl lg:text-5xl`}>
                    {slide.title}
                  </h2>

                  <p className="mt-2 lg:mt-3 text-sm text-white sm:text-base">
                    {slide.subtitle}
                  </p>

                  <div className="mt-3 lg:mt-6 flex items-center justify-center gap-3">
                    <Button
                      asChild
                      className="h-10 rounded-full bg-white px-6 text-sm font-semibold text-black hover:bg-neutral-200"
                    >
                      <Link href={slide.href}>Shop</Link>
                    </Button>

                    <Button
                      asChild
                      className="h-10 rounded-full bg-red-600 px-6 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      <Link href="/products">Explore</Link>
                    </Button>
                  </div>
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Three fixed-size indicators, centred at the bottom. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 lg:bottom-4 z-20 flex justify-center">
          <div className="pointer-events-auto flex items-center gap-2">
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={current === index ? "true" : undefined}
                className={cn(
                  "h-[1px] w-2.5 lg:w-3 rounded-full transition-colors duration-200",
                  current === index
                    ? "bg-white"
                    : "bg-gray-400/50 hover:bg-gray-300",
                )}
              />
            ))}
          </div>
        </div>

        {/* Playback first, followed by compact navigation buttons. */}
        <div className="absolute bottom-4 right-4 z-30 flex items-center gap-2 sm:bottom-6 sm:right-7">
          <button
            type="button"
            onClick={toggleAutoplay}
            aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
            className="relative flex h-6 w-6 lg:h-10 lg:w-10 items-center justify-center rounded-full bg-white/90 text-black hover:bg-white"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="absolute inset-0 h-full w-full -rotate-90"
            >
              <circle
                cx="20"
                cy="20"
                r="17.5"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1.5"
              />
              {isPlaying && (
                <circle
                  key={`${current}-${progressKey}`}
                  cx="20"
                  cy="20"
                  r="17.5"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeDasharray="109.96"
                  strokeDashoffset="109.96"
                  className="hero-progress"
                />
              )}
            </svg>

            {isPlaying ? (
              <Pause className="relative h-2 w-2 lg:h-4 lg:w-4" />
            ) : (
              <Play className="relative h-2 w-2 lg:h-4 lg:w-4 translate-x-px" />
            )}
          </button>

          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            aria-label="Previous slide"
            className=" h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black hover:bg-white hidden lg:flex"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => api?.scrollNext()}
            aria-label="Next slide"
            className="hidden lg:flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black hover:bg-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </Carousel>
    </section>
  );
}
