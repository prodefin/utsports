
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type MouseEvent,
} from "react";
import { ArrowRight } from "lucide-react";
import { Barlow_Condensed } from "next/font/google";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

type Product = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  brand?: string | null;
  imageUrl: string | null;
};

type CategoryCollection = {
  categorySlug?: string | null;
  products: Product[];
};

type KitData = {
  battingGloves: CategoryCollection;
  helmets: CategoryCollection;
  glovesAndMitts: CategoryCollection;
  legGuards: CategoryCollection;
  shoes: CategoryCollection;
};

type Props = {
  data: KitData;
};

const TABS = [
  { key: "battingGloves", label: "Batting Gloves", viewAll: "View All Gloves" },
  { key: "helmets", label: "Helmets", viewAll: "View All Helmets" },
  { key: "glovesAndMitts", label: "Gloves & Mitts", viewAll: "View All Gloves & Mitts" },
  { key: "legGuards", label: "Leg Guards", viewAll: "View All Leg Guards" },
  { key: "shoes", label: "Cricket Shoes", viewAll: "View All Shoes" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);

export function CompleteCricketKit({ data }: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>("battingGloves");
  const [progress, setProgress] = useState(0);

  const railRef = useRef<HTMLDivElement>(null);
  const pointerStartX = useRef(0);
  const pointerStartScroll = useRef(0);
  const isDragging = useRef(false);
  const didDrag = useRef(false);

  const tab = TABS.find((item) => item.key === activeTab) ?? TABS[0];
  const collection = data[activeTab];
  const products = collection?.products ?? [];

  const updateProgress = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const maxScroll = rail.scrollWidth - rail.clientWidth;
    setProgress(maxScroll > 0 ? rail.scrollLeft / maxScroll : 0);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollTo({ left: 0, behavior: "auto" });
    updateProgress();

    const observer = new ResizeObserver(updateProgress);
    observer.observe(rail);

    return () => observer.disconnect();
  }, [activeTab, products.length, updateProgress]);

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;

    const rail = railRef.current;
    if (!rail) return;

    isDragging.current = true;
    didDrag.current = false;
    pointerStartX.current = event.clientX;
    pointerStartScroll.current = rail.scrollLeft;
    rail.setPointerCapture(event.pointerId);
  };

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;

    const rail = railRef.current;
    if (!rail) return;

    const distance = event.clientX - pointerStartX.current;
    if (Math.abs(distance) > 4) didDrag.current = true;

    if (didDrag.current) {
      rail.scrollLeft = pointerStartScroll.current - distance;
    }
  };

  const endDrag = () => {
    isDragging.current = false;
    updateProgress();
  };

  const preventDraggedClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!didDrag.current) return;

    event.preventDefault();
    event.stopPropagation();
    didDrag.current = false;
  };

  if (!TABS.some((item) => (data[item.key]?.products?.length ?? 0) > 0)) {
    return null;
  }

  return (
    <section
      aria-labelledby="complete-kit-heading"
      className="bg-white py-10 text-zinc-950 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-[1800px] px-4 sm:px-7 lg:px-10">
        {/* Heading left, category tabs right */}
        <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-center md:justify-between lg:mb-9">
          <h2
            id="complete-kit-heading"
            className={`${barlow.className} text-[15px] font-semibold uppercase tracking-tight sm:text-[25px]  mb-2l`}
          >
            Complete Your Cricket Kit
          </h2>

          <div
            role="tablist"
            aria-label="Cricket equipment categories"
            className="flex max-w-full items-center gap-5 overflow-x-auto border-b border-neutral-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-7 lg:gap-8"
          >
            {TABS.map((item) => {
              const selected = activeTab === item.key;
              const hasProducts = (data[item.key]?.products?.length ?? 0) > 0;

              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  disabled={!hasProducts}
                  onClick={() => setActiveTab(item.key)}
                  className={`${barlow.className} relative shrink-0 pb-3 text-[10px] font-semibold uppercase tracking-wide transition-colors sm:text-[12px] ${
                    selected
                      ? "text-zinc-950"
                      : "text-neutral-400 hover:text-zinc-950"
                  } disabled:cursor-not-allowed disabled:opacity-30`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[2px] bg-red-600 transition-transform duration-200 ${
                      selected ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Four products per category; drag with mouse or swipe on touch */}
        <div
          ref={railRef}
          onScroll={updateProgress}
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={preventDraggedClick}
          className={`flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 touch-pan-x select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4 lg:gap-5 ${
            isDragging.current ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{ WebkitUserSelect: "none" }}
        >
          {products.map((product) => (
            <article
              key={product._id}
              className="w-[72%] shrink-0 snap-start sm:w-[46%] md:w-[31.5%] xl:w-[24%]"
            >
              <Link
                href={`/products/${product.slug}`}
                draggable={false}
                className="group block"
              >
                <div className="relative aspect-[4/4.3] overflow-hidden bg-white">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      draggable={false}
                      sizes="(max-width: 639px) 72vw, (max-width: 767px) 46vw, (max-width: 1279px) 31.5vw, 24vw"
                      className="object-contain p-1 transition-transform duration-300 ease-out group-hover:scale-[1.025] sm:p-2"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                      Image unavailable
                    </div>
                  )}
                </div>

                <div className="border-t border-neutral-200 pt-3">
                  {product.brand && (
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                      {product.brand}
                    </p>
                  )}
                  <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-zinc-950 transition-colors group-hover:text-red-600">
                    {product.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-zinc-700">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* View-all link and short progress bar */}
        <div className="mt-5 flex items-center justify-between gap-5">
          {collection?.categorySlug ? (
            <Link
              href={`/products?category=${encodeURIComponent(collection.categorySlug)}`}
              className="group inline-flex tracking-tight items-center gap-2 text-[11px] uppercase font-medium  text-zinc-700 transition-colors hover:text-red-600 underline sm:text-[13px]"
            >
              {tab.viewAll}
              
            </Link>
          ) : (
            <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
              {tab.viewAll}
            </span>
          )}

          <div
            className="h-[2px] w-28 shrink-0 overflow-hidden bg-neutral-200 sm:w-36 lg:w-44"
            role="progressbar"
            aria-label={`${tab.label} carousel position`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <div
              className="h-full bg-zinc-950 transition-[width] duration-150"
              style={{
                width: `${
                  products.length > 1
                    ? Math.max(10, progress * 100)
                    : 100
                }%`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
