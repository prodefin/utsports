"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Grid2x2 } from "lucide-react";
import type { ALL_CATEGORIES_QUERYResult } from "@/sanity.types";

interface CategoryTilesProps {
  categories: ALL_CATEGORIES_QUERYResult;
  activeCategory?: string;
}

export function CategoryTiles({ categories, activeCategory }: CategoryTilesProps) {
  return (
    <div className="relative">
      <div className="flex gap-3 overflow-x-auto px-4 py-4 [scrollbar-width:none] sm:gap-4 sm:px-6 lg:px-10 [&::-webkit-scrollbar]:hidden">
        <Link
          href="/"
          className={`group relative w-44 shrink-0 overflow-hidden rounded-2xl border transition duration-300 sm:w-56 ${
            !activeCategory
              ? "border-[#b7f34a] ring-1 ring-[#b7f34a]/40"
              : "border-white/10 hover:border-[#b7f34a]/60"
          }`}
        >
          <div className="relative h-32 sm:h-40">
            <div className="absolute inset-0 bg-gradient-to-br from-[#252d20] via-[#141914] to-black" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Grid2x2 className="h-10 w-10 text-[#b7f34a]/70 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 sm:p-4">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#b7f34a]">Explore</p>
                <p className="mt-1 text-sm font-black text-white sm:text-base">All Gear</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-white/70 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#b7f34a]" />
            </div>
          </div>
        </Link>

        {categories.map((category) => {
          const isActive = activeCategory === category.slug;
          const imageUrl = category.image?.asset?.url;
          return (
            <Link
              key={category._id}
              href={`/?category=${category.slug}`}
              className={`group relative w-44 shrink-0 overflow-hidden rounded-2xl border transition duration-300 sm:w-56 ${
                isActive ? "border-[#b7f34a] ring-1 ring-[#b7f34a]/40" : "border-white/10 hover:border-[#b7f34a]/60"
              }`}
            >
              <div className="relative h-32 sm:h-40">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={category.title ?? "Sports category"}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-110"
                    sizes="224px"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#26351d] to-[#090b0a]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#b7f34a]">Shop category</p>
                    <p className="mt-1 line-clamp-1 text-sm font-black text-white sm:text-base">{category.title}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/70 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#b7f34a]" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
