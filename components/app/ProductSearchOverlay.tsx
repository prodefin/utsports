
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, Search, X } from "lucide-react";
import { Barlow_Condensed, Inter } from "next/font/google";
import { formatPrice } from "@/lib/utils";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

type SearchProduct = {
  _id: string;
  name: string | null;
  slug: string | null;
  price: number | null;
  image?: {
    asset?: {
      url?: string | null;
    } | null;
  } | null;
  category?: {
    title?: string | null;
    slug?: string | null;
  } | null;
  stock?: number | null;
};

interface ProductSearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function ProductSearchOverlay({
  open,
  onClose,
}: ProductSearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  useEffect(() => {
    const term = query.trim();

    if (!open || term.length < 2) {
      setProducts([]);
      setLoading(false);
      setError(false);
      return;
    }

    let cancelled = false;

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(
          `/api/products/search?q=${encodeURIComponent(term)}`,
        );

        if (!response.ok) throw new Error("Search request failed");

        const data = await response.json();

        if (!cancelled) setProducts(data.products ?? []);
      } catch {
        if (!cancelled) {
          setProducts([]);
          setError(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [query, open]);

  if (!open) return null;

function submitSearch(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const term = query.trim();

  if (!term) return;

  onClose();
  router.push(`/products?q=${encodeURIComponent(term)}`);
}

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/45 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        className="mx-auto mt-0 max-h-[85dvh] overflow-y-auto bg-white shadow-2xl sm:mt-16 sm:max-w-2xl sm:rounded-xl"
      >
        <div className="flex items-center gap-4 border-b border-black/10 px-5 sm:px-7">
          <Search className="h-5 w-5 shrink-0 text-zinc-500" />

          <form onSubmit={submitSearch} className="flex flex-1 items-center">
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products, brands, equipment..."
              aria-label="Search products"
              className={`${inter.className} h-16 w-full bg-transparent text-sm text-black outline-none placeholder:text-zinc-400 sm:text-base`}
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mr-2 p-2 text-zinc-500 hover:text-black"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center text-zinc-500 transition hover:text-black"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <p
            className={`${barlow.className} mb-4 text-xs font-bold uppercase tracking-[0.16em] text-zinc-500`}
          >
            {query.trim().length < 2
              ? "Find your equipment"
              : loading
                ? "Searching"
                : "Search results"}
          </p>

          {loading && (
            <div className="flex items-center gap-2 py-8 text-sm text-zinc-500">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Finding products...
            </div>
          )}

          {!loading && error && (
            <p className="py-8 text-sm text-zinc-500">
              Search is temporarily unavailable. Please try again.
            </p>
          )}

          {!loading &&
            !error &&
            query.trim().length >= 2 &&
            products.length === 0 && (
              <p className="py-8 text-sm text-zinc-500">
                No matching products found. Try another search.
              </p>
            )}

          {!loading && products.length > 0 && (
            <div className="divide-y divide-zinc-100">
              {products.map((product) => {
                const imageUrl = product.image?.asset?.url;

                return (
                  <Link
                    key={product._id}
                    href={`/products/${product.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-4 py-3 transition-opacity hover:opacity-70"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-zinc-100">
                      {imageUrl && (
                        <Image
                          src={imageUrl}
                          alt={product.name ?? "Product"}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-900">
                        {product.name}
                      </p>

                      {product.category?.title && (
                        <p className="mt-1 text-xs text-zinc-500">
                          {product.category.title}
                        </p>
                      )}

                      <p className="mt-1 text-sm font-semibold text-zinc-900">
                        {formatPrice(product.price ?? 0)}
                      </p>
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400" />
                  </Link>
                );
              })}
            </div>
          )}

          {query.trim().length >= 2 && (
            <form onSubmit={submitSearch} className="mt-5">
              <button
                type="submit"
                className={`${barlow.className} flex w-full items-center justify-center gap-2 bg-black px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:bg-zinc-800`}
              >
                View all results
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
