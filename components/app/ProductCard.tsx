
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton } from "@/components/app/AddToCartButton";
import { StockBadge } from "@/components/app/StockBadge";
import type { FILTER_PRODUCTS_BY_NAME_QUERYResult } from "@/sanity.types";

type Product = FILTER_PRODUCTS_BY_NAME_QUERYResult[number];

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [hoveredImageIndex, setHoveredImageIndex] = useState<number | null>(
    null
  );

  const images = product.images ?? [];
  const mainImageUrl = images[0]?.asset?.url;

  const displayedImageUrl =
    hoveredImageIndex !== null
      ? images[hoveredImageIndex]?.asset?.url
      : mainImageUrl;

  const stock = product.stock ?? 0;
  const hasMultipleImages = images.length > 1;

  return (
    <article className="group flex h-full min-w-0 flex-col bg-white text-black">
      {/* Product image */}
      <Link
        href={`/products/${product.slug}`}
        className="block"
        aria-label={`View ${product.name ?? "product"}`}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-white">
          {displayedImageUrl ? (
            <Image
              src={displayedImageUrl}
              alt={product.name ?? "Sports product"}
              fill
              priority={false}
              className="object-contain transition-opacity duration-300"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-white text-sm text-zinc-400">
              No image available
            </div>
          )}

          {stock <= 0 && (
            <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-black">
              Sold out
            </span>
          )}
        </div>
      </Link>

      {/* Minimal image previews */}
      {hasMultipleImages && (
        <div className="flex gap-2 overflow-x-auto bg-white py-2">
          {images.slice(0, 5).map((image, index) => (
            <button
              key={image._key ?? index}
              type="button"
              aria-label={`Preview image ${index + 1} of ${product.name ?? "product"}`}
              aria-pressed={hoveredImageIndex === index}
              onMouseEnter={() => setHoveredImageIndex(index)}
              onMouseLeave={() => setHoveredImageIndex(null)}
              onFocus={() => setHoveredImageIndex(index)}
              onBlur={() => setHoveredImageIndex(null)}
              onClick={() => setHoveredImageIndex(index)}
              className={`relative h-10 w-10 shrink-0 overflow-hidden bg-white ${
                hoveredImageIndex === index
                  ? "outline outline-1 outline-black"
                  : "outline outline-1 outline-transparent"
              }`}
            >
              {image.asset?.url && (
                <Image
                  src={image.asset.url}
                  alt=""
                  fill
                  className="object-contain"
                  sizes="40px"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Product name and price */}
      <div className="flex flex-1 flex-col bg-white pt-3">
        <Link
          href={`/products/${product.slug}`}
          className="block"
        >
          <h3 className="line-clamp-2 text-sm font-normal leading-5 text-black transition-opacity group-hover:opacity-65 sm:text-base">
            {product.name ?? "Untitled product"}
          </h3>
        </Link>

        <p className="mt-1 text-sm font-semibold text-black sm:text-base">
          {formatPrice(product.price)}
        </p>

        <div className="mt-2">
          <StockBadge productId={product._id} stock={stock} />
        </div>

        {/* Add to cart */}
        <div className="mt-auto pt-3">
          <AddToCartButton
            productId={product._id}
            name={product.name ?? "Sports product"}
            price={product.price ?? 0}
            image={mainImageUrl ?? undefined}
            stock={stock}
          />
        </div>
      </div>
    </article>
  );
}
