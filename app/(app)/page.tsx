
import Image from "next/image";
import Link from "next/link";
import { Barlow_Condensed } from "next/font/google";

import { sanityFetch } from "@/sanity/lib/live";
import { ALL_CATEGORIES_QUERY } from "@/lib/sanity/queries/categories";
import {
  BAT_BRAND_SHOWCASE_QUERY,
  COMPLETE_CRICKET_KIT_QUERY,
  CRICKET_KITS_SHOWCASE_QUERY,
} from "@/lib/sanity/queries/products";
import { Footer } from "@/components/app/Footer";
import { HomeCategorySection } from "@/components/app/HomeCategorySection";
import { FeaturedCarousel } from "@/components/app/FeaturedCarousel";
import { BatBrandShowcase } from "@/components/app/BatBrandShowcase";
import { CompleteCricketKit } from "@/components/app/CompleteCricketKit";
import { FAQSection } from "@/components/app/FAQSection";
import { CTASection } from "@/components/app/CTASection";
import {
  CricketKitsShowcase,
  type CricketKitProduct,
} from "@/components/app/CricketKitsShowcase";

import BatBanner from "@/public/images/image1.png";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const BRAND_CONTENT = {
  CA: {
    headline: "Built for the big innings.",
    description: "Explore CA cricket bats.",
  },
  MB: {
    headline: "Find your next match-winning bat.",
    description: "Explore MB cricket bats.",
  },
  IHSAN: {
    headline: "Made for the crease.",
    description: "Explore IHSAN cricket bats.",
  },
  HS: {
    headline: "Find your perfect bat.",
    description: "Explore HS cricket bats.",
  },
  BS: {
    headline: "Ready for your next innings.",
    description: "Explore BS cricket bats.",
  },
} as const;

function CricketBatsBanner() {
  return (
    <section
      aria-label="Shop cricket bats"
      className="relative w-full overflow-hidden bg-zinc-950"
    >
      <div className="relative aspect-[16/9] min-h-[360px] w-full sm:aspect-[16/7] sm:min-h-[440px] lg:aspect-[16/6] lg:min-h-[500px]">
        <Image
          src={BatBanner}
          alt="Explore premium cricket bats from CA, Emperor and MB"
          fill
          priority={false}
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t " />

        <div className="absolute inset-x-0 bottom-[10%] z-10 flex flex-col items-center px-5 text-center sm:bottom-[12%]">
          <h2
            className={`${barlowCondensed.className} text-3xl font-semibold uppercase leading-none tracking-tight text-white drop-shadow-md sm:text-4xl md:text-4xl lg:text-4xl`}
          >
            Shop Cricket Bats
          </h2>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <Link
              href="/?category=cricket-bats"
              className="inline-flex min-h-8 min-w-24 items-center justify-center rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
            >
              View Bats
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
  );
}

function CTABanner() {
  return (
    <section
      aria-label="Shop cricket bats"
      className="relative w-full overflow-hidden bg-zinc-950"
    >
      <div className="relative aspect-[16/9] min-h-[360px] w-full sm:aspect-[16/7] sm:min-h-[440px] lg:aspect-[16/6] lg:min-h-[500px]">
        <Image
          src={BatBanner}
          alt="Explore premium cricket bats from CA, Emperor and MB"
          fill
          priority={false}
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t " />

        <div className="absolute inset-x-0 bottom-[10%] z-10 flex flex-col items-center px-5 text-center sm:bottom-[12%]">
          <h2
            className={`${barlowCondensed.className} text-3xl font-semibold uppercase leading-none tracking-tight text-white drop-shadow-md sm:text-4xl md:text-4xl lg:text-4xl`}
          >
            Shop Cricket Bats
          </h2>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <Link
              href="/?category=cricket-bats"
              className="inline-flex min-h-8 min-w-24 items-center justify-center rounded-full bg-white px-5 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
            >
              View Bats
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
  );
}

export default async function HomePage() {
  const [
    categoriesResult,
    showcaseResult,
    kitResult,
    cricketKitsResult,
  ] = await Promise.all([
    sanityFetch({ query: ALL_CATEGORIES_QUERY }),
    sanityFetch({ query: BAT_BRAND_SHOWCASE_QUERY }),
    sanityFetch({ query: COMPLETE_CRICKET_KIT_QUERY }),
    sanityFetch({ query: CRICKET_KITS_SHOWCASE_QUERY }),
  ]);

  const categories = categoriesResult.data;
  const brandProducts = showcaseResult.data;

  const collections = Object.entries(BRAND_CONTENT)
    .map(([brand, content]) => {
      const collection =
        brandProducts[brand as keyof typeof BRAND_CONTENT];

      return {
        name: brand,
        headline: content.headline,
        description: content.description,
        imageUrl: collection?.imageUrl ?? null,
        products: collection?.products ?? [],
      };
    })
    .filter((collection) => collection.products.length > 0);

  const cricketKitProducts =
    cricketKitsResult.data as CricketKitProduct[];

  return (
    <main className="min-h-screen bg-white text-zinc-950">
      <FeaturedCarousel />

      <HomeCategorySection categories={categories} />

      <CricketBatsBanner />

      {collections.length > 0 && (
        <BatBrandShowcase collections={collections} />
      )}

      <CompleteCricketKit data={kitResult.data} />

      <CricketKitsShowcase products={cricketKitProducts} />
      <CTASection />
      <FAQSection />
      
        
    </main>
  );
}
