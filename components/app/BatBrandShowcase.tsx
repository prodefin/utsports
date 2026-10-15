
"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Barlow_Condensed } from "next/font/google";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

type BatProduct = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  brand: string;
  imageUrl: string | null;
};

type BrandCollection = {
  name: string;
  headline: string;
  description: string;
  imageUrl: string | null;
  products: BatProduct[];
};

type Props = {
  collections: BrandCollection[];
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);

export function BatBrandShowcase({ collections }: Props) {
  const [activeBrand, setActiveBrand] = useState(
    collections[0]?.name ?? ""
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);

  const activeCollection = useMemo(
    () => collections.find((item) => item.name === activeBrand),
    [collections, activeBrand]
  );

  const updateScrollState = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const currentScroll = Math.max(0, rail.scrollLeft);

    setScrollProgress(
      maxScroll > 0 ? Math.min(1, currentScroll / maxScroll) : 0
    );
    setCanScrollLeft(currentScroll > 2);
    setCanScrollRight(currentScroll < maxScroll - 2);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollTo({ left: 0, behavior: "instant" });
    updateScrollState();

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(rail);

    return () => observer.disconnect();
  }, [activeBrand, activeCollection, updateScrollState]);

  const scrollRail = (direction: "left" | "right") => {
    const rail = railRef.current;
    if (!rail) return;

    const distance = Math.max(200, rail.clientWidth * 0.75);

    rail.scrollBy({
      left: direction === "right" ? distance : -distance,
      behavior: "smooth",
    });
  };

  if (!activeCollection) return null;

  return (
    <section
      aria-labelledby="bat-brand-heading"
      className="bg-white py-10 text-zinc-950 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-7 lg:px-10">
        {/* Premium centered brand navigation */}
        <div className="mb-7 flex justify-center sm:mb-9">
          <div
            role="tablist"
            aria-label="Cricket bat brands"
            className="flex max-w-full items-center justify-center gap-6 overflow-x-auto border-b border-neutral-200 px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-10"
          >
            {collections.map((collection) => {
              const isActive = activeBrand === collection.name;

              return (
                <button
                  key={collection.name}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveBrand(collection.name)}
                  className={`${barlowCondensed.className} relative shrink-0 pb-3 text-lg font-semibold uppercase tracking-[0.08em] transition-colors sm:text-xl ${
                    isActive
                      ? "text-zinc-950"
                      : "text-neutral-400 hover:text-zinc-950"
                  }`}
                >
                  {collection.name}

                  <span
                    className={`absolute inset-x-0 bottom-0 h-[2px] bg-red-600 transition-transform duration-200 ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact category image and product rail */}
        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[0.9fr_1.1fr] md:gap-6 lg:gap-8">
          {/* Category image */}
          <div className="min-w-0">
            <div className="relative mx-auto aspect-[16/10] w-full max-w-[520px] overflow-hidden bg-neutral-100 md:aspect-[5/5]">
              {activeCollection.imageUrl ? (
                <Image
                  src={activeCollection.imageUrl}
                  alt={`${activeCollection.name} cricket bats category`}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 42vw, 38vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                  Category image coming soon
                </div>
              )}
            </div>
          </div>

          {/* Product carousel */}
          <div className="min-w-0">
           
<div className="mb-3 flex items-center justify-between gap-3">
  <Link
    href={`/products?category=${encodeURIComponent(
      `${activeBrand.toLowerCase()}-bats`
    )}`}
    className="group inline-flex min-h-10 items-center gap-2 border-b border-neutral-300 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-700 transition-colors hover:border-red-600 hover:text-red-600 sm:text-sm"
  >
    Explore all {activeCollection.name} bats
    <ArrowRight
      size={15}
      className="transition-transform group-hover:translate-x-1"
    />
  </Link>

  <div className="hidden items-center gap-2 md:flex">
    <button
      type="button"
      aria-label="Scroll products left"
      onClick={() => scrollRail("left")}
      disabled={!canScrollLeft}
      className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-200 bg-white transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
    >
      <ChevronLeft size={18} />
    </button>

    <button
      type="button"
      aria-label="Scroll products right"
      onClick={() => scrollRail("right")}
      disabled={!canScrollRight}
      className="inline-flex size-9 items-center justify-center rounded-full border border-neutral-200 bg-white transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
    >
      <ChevronRight size={18} />
    </button>
  </div>
</div>


            <div
              ref={railRef}
              onScroll={updateScrollState}
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
            >
              {activeCollection.products.map((product) => (
                <article
                  key={product._id}
                  className="w-[62%] shrink-0 snap-start sm:w-[42%] md:w-[58%] lg:w-[48%] xl:w-[40%]"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    className="group block"
                  >
                    {/* Clean white product image */}
                    <div className="relative aspect-[4/4.5] overflow-hidden bg-white">
                      {product.imageUrl ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          sizes="(max-width: 639px) 62vw, (max-width: 767px) 42vw, (max-width: 1023px) 58vw, (max-width: 1279px) 48vw, 40vw"
                          className="object-contain p-1.5 transition-transform duration-300 ease-out group-hover:scale-[1.02] sm:p-2"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                          Image unavailable
                        </div>
                      )}
                    </div>

                    <div className="border-t border-neutral-200 pt-2.5">
                      <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-zinc-900 transition-colors group-hover:text-red-600">
                        {product.name}
                      </h3>

                      <p className="mt-1.5 text-sm font-bold tracking-tight text-zinc-950">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>

            {/* Carousel progress */}
            <div
              className="mt-2 h-px w-full overflow-hidden bg-neutral-200"
              role="progressbar"
              aria-label="Product carousel position"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(scrollProgress * 100)}
            >
              <div
                className="h-full bg-red-600 transition-[width] duration-150"
                style={{
                  width: `${
                    activeCollection.products.length > 1
                      ? Math.max(8, scrollProgress * 100)
                      : 100
                  }%`,
                }}
              />
            </div>

            <p className="mt-3 text-center text-[11px] text-neutral-400 md:hidden">
              Swipe to explore
            </p>
          </div>
        </div>

     
      </div>
    </section>
  );
}
