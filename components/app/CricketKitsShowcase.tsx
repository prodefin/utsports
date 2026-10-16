
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Barlow_Condensed } from "next/font/google";
import KITS_BANNER from "@/public/images/banner3.svg";
const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export interface CricketKitProduct {
  _id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  brand: string | null;
  stock: number | null;
  imageUrl: string | null;
}

interface CricketKitsShowcaseProps {
  products: CricketKitProduct[];
}

const KITS_CATEGORY_URL = "/products?category=cricket-kits";

// Update the filename or extension here if your banner differs.


function formatPrice(price: number | null) {
  if (price === null) return "Price unavailable";

  return `Rs. ${price.toLocaleString("en-PK")}`;
}

export function CricketKitsShowcase({
  products,
}: CricketKitsShowcaseProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  function updateProgress() {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;

    setProgress(
      maxScroll > 0 ? track.scrollLeft / maxScroll : 0
    );
  }

  function scrollProducts(direction: "left" | "right") {
    const track = trackRef.current;
    if (!track) return;

    track.scrollBy({
      left:
        (direction === "right" ? 1 : -1) *
        track.clientWidth *
        0.85,
      behavior: "smooth",
    });
  }

  return (
    <section
      aria-labelledby="cricket-kits-heading"
      className="w-full bg-white text-black"
    >
      {/* Full-width campaign banner */}
      <section
      aria-label="Shop cricket kits"
      className="relative w-full overflow-hidden bg-zinc-950"
    >
      <div className="relative aspect-[16/9] min-h-[360px] w-full sm:aspect-[16/7] sm:min-h-[440px] lg:aspect-[16/7] lg:min-h-[500px]">
        <Image
          src={KITS_BANNER}
          alt="Explore complete cricket kits"
          fill
          priority={false}
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/5" />

        <div className="absolute inset-x-0 bottom-[10%] z-10 flex flex-col items-center px-5 text-center sm:bottom-[12%]">
          <h2
            className={`${barlow.className} text-3xl font-semibold uppercase leading-none tracking-tight text-white drop-shadow-md sm:text-4xl md:text-4xl lg:text-4xl`}
          >
            Shop Cricket Kits
          </h2>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <Link
              href="/?category=cricket-kits"
              className="inline-flex min-h-8 min-w-24 items-center justify-center rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
            >
              View Kits
            </Link>

            <Link
              href="/?category=cricket"
              className="inline-flex min-h-8 min-w-24 items-center justify-center rounded-full bg-red-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Cricket Products
            </Link>
          </div>
        </div>
      </div>
    </section>


      {/* Product carousel */}
      {products.length > 0 ? (
        <div className="px-5 sm:px-8 lg:px-12">
          <div
            ref={trackRef}
            onScroll={updateProgress}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-6 sm:pt-6 lg:gap-7"
          >
            {products.map((product) => (
              <article
                key={product._id}
                className="w-[76%] shrink-0 snap-start bg-white sm:w-[44%] lg:w-[calc((100%-5.25rem)/4)]"
              >
                <Link
                  href={
                    product.slug
                      ? `/products/${product.slug}`
                      : "/products"
                  }
                  className="block"
                >
                  <div className="relative aspect-[4/5] w-full bg-white">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name ?? "Cricket kit"}
                        fill
                        sizes="(max-width: 640px) 76vw, (max-width: 1024px) 44vw, 25vw"
                        className="object-contain"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-zinc-400">
                        Image unavailable
                      </div>
                    )}

                    {product.stock !== null &&
                      product.stock <= 0 && (
                        <span className="absolute left-0 top-0 bg-white py-1 pr-2 text-[10px] font-medium uppercase tracking-wide">
                          Sold out
                        </span>
                      )}
                  </div>

                  <div className="mt-3 border-t border-zinc-200 pt-3">
                    {product.brand && (
                      <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-500">
                        {product.brand}
                      </p>
                    )}

                    <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-black sm:text-base">
                      {product.name ?? "Cricket Kit"}
                    </h3>

                    <p className="mt-2 text-sm font-medium text-black">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {/* Progress indicator and navigation */}
          <div className="flex items-center sm:gap-40 pb-9  pt-6 sm:pb-12">
            <div className="h-[1.5px]  flex-1 bg-zinc-200">
              <div
                className="h-full bg-red-600 transition-[width] duration-150"
                style={{
                  width: `${Math.max(10, progress * 100)}%`,
                }}
              />
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollProducts("left")}
                aria-label="Previous cricket kits"
                className="flex h-9 w-9 items-center justify-center "
              >
                <ArrowLeft size={16} strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => scrollProducts("right")}
                aria-label="Next cricket kits"
                className="flex h-9 w-9 items-center justify-center"
              >
                <ArrowRight size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <p className="px-5 py-8 text-sm text-zinc-500 sm:px-8 lg:px-12">
          No cricket kits are available yet.
        </p>
      )}
    </section>
  );
}
