
import { sanityFetch } from "@/sanity/lib/live";
import {
  FILTER_PRODUCTS_BY_NAME_QUERY,
  FILTER_PRODUCTS_BY_PRICE_ASC_QUERY,
  FILTER_PRODUCTS_BY_PRICE_DESC_QUERY,
  FILTER_PRODUCTS_BY_RELEVANCE_QUERY,
} from "@/lib/sanity/queries/products";
import { ALL_CATEGORIES_QUERY } from "@/lib/sanity/queries/categories";
import { ProductSection } from "@/components/app/ProductSection";
import { CategoryTiles } from "@/components/app/CategoryTiles";

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    color?: string;
    material?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    inStock?: string;
  }>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const searchQuery = params.q ?? "";
  const categorySlug = params.category ?? "";
  const color = params.color ?? "";
  const material = params.material ?? "";
  const minPrice = Number(params.minPrice) || 0;
  const maxPrice = Number(params.maxPrice) || 0;
  const sort = params.sort ?? (searchQuery ? "relevance" : "name");
  const inStock = params.inStock === "true";

  const getQuery = () => {
    switch (sort) {
      case "price_asc":
        return FILTER_PRODUCTS_BY_PRICE_ASC_QUERY;
      case "price_desc":
        return FILTER_PRODUCTS_BY_PRICE_DESC_QUERY;
      case "relevance":
        return FILTER_PRODUCTS_BY_RELEVANCE_QUERY;
      default:
        return FILTER_PRODUCTS_BY_NAME_QUERY;
    }
  };

  const [{ data: products }, { data: categories }] = await Promise.all([
    sanityFetch({
      query: getQuery(),
      params: {
        searchQuery,
        categorySlug,
        color,
        material,
        minPrice,
        maxPrice,
        inStock,
      },
    }),
    sanityFetch({
      query: ALL_CATEGORIES_QUERY,
    }),
  ]);

  const heading = searchQuery
    ? `Results for "${searchQuery}"`
    : categorySlug
      ? categorySlug.replace(/-/g, " ")
      : "All products";

  return (
    <div className="min-h-screen bg-white text-zinc-950 dark:bg-[#090b0a] dark:text-white">
      <section className="border-b border-zinc-200 bg-white pt-28 dark:border-white/10 dark:bg-[#090b0a] sm:pt-32">
        <div className="mx-auto max-w-[1440px] px-4 pb-7 sm:px-6 lg:px-10">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-zinc-500">
            UtSports / Shop
          </p>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold capitalize tracking-tight sm:text-4xl lg:text-5xl">
                {heading}
              </h1>

              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                {searchQuery
                  ? "Find the equipment you need for your next game."
                  : "Explore equipment for every game and every ambition."}
              </p>
            </div>

            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
          </div>
        </div>

        <div className="pb-5">
          <CategoryTiles
            categories={categories}
            activeCategory={categorySlug || undefined}
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        <ProductSection
          categories={categories}
          products={products}
          searchQuery={searchQuery}
        />
      </section>
    </div>
  );
}
