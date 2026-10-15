
"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { urlFor } from "@/sanity/lib/image";
import type { ALL_CATEGORIES_QUERYResult } from "@/sanity.types";
import { Barlow_Condensed, Inter } from "next/font/google";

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

// The exact order displayed on the homepage.
const HOMEPAGE_CATEGORY_SLUGS = [
  "cricket-bats",
  "cricket-helmets",
  "cricket-gloves-and-mitts",
  
  "cricket-leg-guards",
  "cricket-shoes",
  "cricket-gloves",
  "cricket-accessories",
] as const;

interface HomeCategorySectionProps {
  categories: ALL_CATEGORIES_QUERYResult;
}

export function HomeCategorySection({
  categories,
}: HomeCategorySectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef(0);
  const pointerStartScroll = useRef(0);
  const isDragging = useRef(false);
  const [progress, setProgress] = useState(0);

  // Match categories by slug and explicitly preserve our chosen order.
  const homepageCategories = HOMEPAGE_CATEGORY_SLUGS
    .map((slug) =>
      categories.find(
        (category) => category.slug === slug
      )
    )
    .filter(
      (category): category is ALL_CATEGORIES_QUERYResult[number] =>
        Boolean(category)
    );

  const updateProgress = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    const maxScroll =
      container.scrollWidth - container.clientWidth;

    setProgress(
      maxScroll > 0
        ? Math.min(1, Math.max(0, container.scrollLeft / maxScroll))
        : 0
    );
  }, []);

  const scroll = (direction: "left" | "right") => {
    const container = scrollRef.current;
    if (!container) return;

    const firstCard = container.firstElementChild as HTMLElement | null;
    const styles = getComputedStyle(container);
    const gap = parseFloat(styles.columnGap || "0");
    const distance = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : container.clientWidth / 4;

    container.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  // Mouse dragging for desktop; native touch scrolling remains enabled.
  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    pointerStartX.current = event.clientX;
    pointerStartScroll.current = scrollRef.current?.scrollLeft ?? 0;
    isDragging.current = true;
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const container = scrollRef.current;
    if (!container || !isDragging.current) return;

    const delta = event.clientX - pointerStartX.current;

    if (Math.abs(delta) > 3) {
      container.dataset.dragging = "true";
      container.scrollLeft = pointerStartScroll.current - delta;
    }
  };

  const stopDragging = () => {
    isDragging.current = false;

    const container = scrollRef.current;
    if (container) {
      delete container.dataset.dragging;
    }
  };

  const handleProgressPointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    const track = event.currentTarget;
    track.setPointerCapture(event.pointerId);

    const updateFromPointer = (clientX: number) => {
      const container = scrollRef.current;
      if (!container) return;

      const rect = track.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / rect.width)
      );

      const maxScroll =
        container.scrollWidth - container.clientWidth;

      container.scrollLeft = ratio * maxScroll;
      setProgress(ratio);
    };

    updateFromPointer(event.clientX);

    const handleMove = (moveEvent: PointerEvent) => {
      updateFromPointer(moveEvent.clientX);
    };

    const cleanup = () => {
      track.removeEventListener("pointermove", handleMove);
      track.removeEventListener("pointerup", cleanup);
      track.removeEventListener("pointercancel", cleanup);
    };

    track.addEventListener("pointermove", handleMove);
    track.addEventListener("pointerup", cleanup);
    track.addEventListener("pointercancel", cleanup);
  };

  if (!homepageCategories.length) return null;

  return (
    <section className="w-full bg-white py-5 text-neutral-950 sm:py-6">
      <div className="w-full px-3 sm:px-5 lg:px-7">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <h2
            className={`${barlowCondensed.className} text-[12px] font-semibold uppercase tracking-tight sm:text-[20px] mt-12 mb-2`}
          >
            Shop by category
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Previous category"
              className="flex size-8 items-center justify-center text-black/50 transition hover:text-black"
            >
              <ArrowLeft size={19} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Next category"
              className="flex size-8 items-center justify-center text-black transition hover:text-black/50"
            >
              <ArrowRight size={19} strokeWidth={1.7} />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          onScroll={updateProgress}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onDragStart={(event) => event.preventDefault()}
          className={`flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4 lg:gap-5 ${isDragging.current ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ touchAction: "pan-x pan-y" }}
          onClickCapture={(event) => {
            const container = scrollRef.current;
            if (container?.dataset.dragging === "true") {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {homepageCategories.map((category) => (
            <Link
              key={category._id}
              draggable={false}
              href={`/products?category=${encodeURIComponent(
                category.slug ?? ""
              )}`}
              className="group w-full shrink-0 snap-start sm:w-[46%] md:w-[31%] lg:w-[calc((100%-60px)/4)]"
            >
              <div className="relative aspect-square overflow-hidden bg-neutral-100">
                {category.image ? (
                  <img
                    src={urlFor(category.image)
                      .width(700)
                      .height(700)
                      .url()}
                    alt={category.title ?? "Sports category"}
                    loading="lazy"
                    draggable={false}
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center p-3">
                    <span
                      className={`${inter.className} text-center text-[9px] font-medium uppercase tracking-wide text-neutral-400`}
                    >
                      {category.title}
                    </span>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5" />

                <div className="pointer-events-none absolute bottom-2 right-2 flex size-8 items-center justify-center bg-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <ArrowUpRight size={16} />
                </div>
              </div>

              <h3
                className={`${inter.className} mt-2 text-[9px] font-bold uppercase tracking-tight sm:mt-3 sm:text-[11px]`}
              >
                {category.title}
              </h3>
            </Link>
          ))}
        </div>

        {/* Thin, interactive progress track */}
        <div
          role="slider"
          aria-label="Category carousel position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress )}
          tabIndex={0}
          onPointerDown={handleProgressPointerDown}
          onKeyDown={(event) => {
            const container = scrollRef.current;
            if (!container) return;

            if (event.key === "ArrowRight") {
              event.preventDefault();
              scroll("right");
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              scroll("left");
            } else if (event.key === "Home") {
              event.preventDefault();
              container.scrollTo({ left: 0, behavior: "smooth" });
            } else if (event.key === "End") {
              event.preventDefault();
              container.scrollTo({
                left: container.scrollWidth,
                behavior: "smooth",
              });
            }
          }}
          className="mt-4 h-[1.5px] w-full cursor-pointer touch-pan-y bg-black/15"
        >
          <div
            className="h-full bg-black transition-[width] duration-100"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
