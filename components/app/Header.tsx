
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Barlow_Condensed, Inter } from "next/font/google";
import {
  Menu,
  Search,
  ShoppingBasket,
  X,
  Pause,
  Play,
  ChevronDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { ProductSearchOverlay } from "@/components/app/ProductSearchOverlay";
import {
  useCartActions,
  useTotalItems,
} from "@/lib/store/cart-store-provider";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// Adjust these URLs if your Sanity category slugs differ.
const LINKS = {
  cricketBats: "/products?category=cricket-bats",
  tapeBallBats: "/products?category=tape-ball-bats",
  hardBallBats: "/products?category=hard-ball-bats",
  cricketProducts: "/products?category=cricket",
  helmets: "/products?category=cricket-helmets",
  kits: "/products?category=cricket-equipment-sets",
  pads: "/products?category=cricket-pads",
  gloves: "/products?category=cricket-gloves",
  shoes: "/products?category=cricket-shoes",
  paddleTennis: "/products?category=paddle-tennis",
  about: "/about",
  contact: "/contact",
};

type HeaderCategory = {
  _id: string;
  title: string;
  slug: string;
  imageUrl: string | null;
};

type HeaderProps = {
  categories: HeaderCategory[];
};


const announcements = [
  {
    text: "Find your edge. Gear up for the game.",
    href: "/products",
  },
  {
    text: "Explore the latest cricket equipment",
    href: LINKS.cricketProducts,
  },
  {
    text: "Discover your next match-winning bat",
    href: LINKS.cricketBats,
  },
];

type MenuKey = "bats" | "cricket" | null;

const batLinks = [
  { label: "All Cricket Bats", href: LINKS.cricketBats },
  { label: "Tape-Ball Bats", href: LINKS.tapeBallBats },
  { label: "Hardball Bats", href: LINKS.hardBallBats },
];

const cricketLinks = [
  { label: "Cricket Helmets", href: LINKS.helmets },
  { label: "Cricket Kits", href: LINKS.kits },
  { label: "Cricket Pads", href: LINKS.pads },
  { label: "Cricket Gloves", href: LINKS.gloves },
  { label: "Cricket Shoes", href: LINKS.shoes },
];



export function Header({ categories }: HeaderProps) {
  const { openCart } = useCartActions();
  const totalItems = useTotalItems();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<MenuKey>(null);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [announcementPlaying, setAnnouncementPlaying] = useState(true);
  const [featureIndex, setFeatureIndex] = useState(0);

  const isHomePage = pathname === "/";
  const transparentHeader = isHomePage && !scrolled;
  
  const findCategory = (terms: string[]) =>
    categories.find((category) => {
      const text = `${category.title} ${category.slug}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    });

  const cricketCategoryTerms = [
    ["helmet"],
    ["kit"],
    ["pad"],
    ["glove"],
    ["shoe"],
  ];

  const batCategoryTerms = [
    ["tape", "ball"],
    ["hard", "ball"],
  ];

  const toCategoryTile = (category: HeaderCategory) => ({
    eyebrow: category.title,
    title: category.title,
    description: "Explore the collection.",
    href: `/products?category=${encodeURIComponent(category.slug)}`,
    image: category.imageUrl,
  });

  const cricketTiles = cricketCategoryTerms
    .map((terms) => findCategory(terms))
    .filter(
      (category): category is HeaderCategory =>
        Boolean(category?.imageUrl),
    )
    .map(toCategoryTile);

  const batTiles = batCategoryTerms
    .map((terms) => findCategory(terms))
    .filter(
      (category): category is HeaderCategory =>
        Boolean(category?.imageUrl),
    )
    .map(toCategoryTile);

  const featureTiles =
    activeMenu === "bats" ? batTiles : cricketTiles;

  const visibleFeatures =
    featureTiles.length > 0
      ? [
          featureTiles[featureIndex % featureTiles.length],
          featureTiles[(featureIndex + 1) % featureTiles.length],
        ]
      : [];


  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!announcementPlaying) return;

    const interval = window.setInterval(() => {
      setAnnouncementIndex(
        (current) => (current + 1) % announcements.length
      );
    }, 4500);

    return () => window.clearInterval(interval);
  }, [announcementPlaying]);

  useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const announcement = announcements[announcementIndex];

  const closeMenus = () => {
    setActiveMenu(null);
    setMobileOpen(false);
  };

  const toggleMenu = (menu: Exclude<MenuKey, null>) => {
    setActiveMenu((current) => (current === menu ? null : menu));
  };

  const headerLinkClass =
    "inline-flex h-full items-center gap-1.5 whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[0.035em] transition-opacity hover:opacity-55";

  const iconButton =
    "relative inline-flex h-10 w-10 shrink-0 items-center justify-center transition-opacity hover:opacity-60";

  const currentFeatures = [
    featureTiles[featureIndex],
    featureTiles[(featureIndex + 1) % featureTiles.length],
  ];

  return (
    <>
      {/* Announcement strip */}
      <div
        className={`${inter.className} relative z-[70] flex h-[42px] items-center justify-center bg-[#ff4438] px-12 text-center text-[11px] font-semibold text-black sm:h-[44px] sm:text-xs`}
      >
        <Link
          key={announcement.text}
          href={announcement.href}
          className="underline decoration-[1px] underline-offset-2 transition-opacity hover:opacity-65"
        >
          {announcement.text}
        </Link>

        <button
          type="button"
          onClick={() => setAnnouncementPlaying((playing) => !playing)}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center sm:right-5"
          aria-label={
            announcementPlaying ? "Pause announcements" : "Play announcements"
          }
        >
          {announcementPlaying ? (
            <Pause className="h-[13px] w-[13px] fill-current" />
          ) : (
            <Play className="h-[13px] w-[13px] fill-current" />
          )}
        </button>
      </div>

      {/* Shared floating navigation */}
      <header
        onMouseLeave={() => setActiveMenu(null)}
        className={`fixed inset-x-0 z-50 transition-[top,padding] duration-300 ease-out ${
          scrolled
            ? "top-2 px-3 sm:px-4"
            : "top-[42px] px-0"
        }`}
      >
        <div
          className={`relative mx-auto flex h-[50px] w-full items-center justify-between px-4  duration-300 sm:px-6 lg:px-8 ${
            scrolled
              ? " border border-black/[0.06] bg-white text-black shadow-[0_8px_32px_rgba(0,0,0,0.10)]"
              : "max-w-full border border-transparent bg-transparent text-black"
          } ${
            transparentHeader ? "text-white" : "text-black"
          }`}
        >
          {/* Desktop navigation */}
          <nav
            className={`${inter.className} hidden h-full items-center gap-4 lg:flex xl:gap-4`}
            aria-label="Main navigation"
          >
            <div
              className="h-full"
              onMouseEnter={() => setActiveMenu("bats")}
            >
              <button
                type="button"
                className={`${headerLinkClass} ${
                  activeMenu === "bats" ? "opacity-55" : ""
                }`}
                aria-expanded={activeMenu === "bats"}
                onClick={() => toggleMenu("bats")}
              >
                Cricket Bats
                <ChevronDown
                  className={`h-2 w-2 transition-transform ${
                    activeMenu === "bats" ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            <div
              className="h-full"
              onMouseEnter={() => setActiveMenu("cricket")}
            >
              <button
                type="button"
                className={`${headerLinkClass} ${
                  activeMenu === "cricket" ? "opacity-55" : ""
                }`}
                aria-expanded={activeMenu === "cricket"}
                onClick={() => toggleMenu("cricket")}
              >
                All Cricket Products
                <ChevronDown
                  className={`h-2 w-2 transition-transform ${
                    activeMenu === "cricket" ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            <Link href={LINKS.shoes} className={headerLinkClass}>
              Shoes
            </Link>

            <Link href={LINKS.paddleTennis} className={headerLinkClass}>
              Paddle Tennis
            </Link>



            <Link href={LINKS.contact} className={headerLinkClass}>
              Contact
            </Link>
          </nav>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen((open) => !open);
              setActiveMenu(null);
            }}
            className={`${iconButton} lg:hidden`}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.7} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.7} />
            )}
          </button>

          {/* Centered wordmark */}
          <Link
            href="/"
            aria-label="UTSports home"
            onClick={closeMenus}
            className={`${barlow.className} absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[23px] font-bold uppercase leading-none tracking-tight sm:text-[26px]`}
          >
            UTSPORTS
          </Link>

          {/* Search and cart */}
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={iconButton}
              aria-label="Search products"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={openCart}
              className={`${iconButton} -mr-2`}
              aria-label={`Open cart (${totalItems} items)`}
            >
              <ShoppingBasket
                className="h-[20px] w-[20px]"
                strokeWidth={1.5}
              />

              {totalItems > 0 && (
                <span className="absolute right-0 top-0 flex h-[15px] min-w-[15px] items-center justify-center bg-[#e53935] px-1 text-[9px] font-semibold leading-none text-white">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Full-width desktop mega menu */}
        <div
          className={`absolute left-0 right-0 top-full hidden overflow-hidden border-b border-black/10 bg-white text-black shadow-[0_18px_35px_rgba(0,0,0,0.10)] transition-[opacity,visibility] duration-200 lg:block ${
            activeMenu
              ? "visible opacity-100"
              : "invisible pointer-events-none opacity-0"
          }`}
          aria-hidden={!activeMenu}
        >
          <div className="mx-auto grid max-w-[1600px] grid-cols-12 gap-8 px-8 py-9 xl:gap-14 xl:px-12 xl:py-12">
            {/* Left category list */}
            <div className="col-span-5">
              <p
                className={`${inter.className} mb-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45`}
              >
                {activeMenu === "bats"
                  ? "Explore cricket bats"
                  : "Explore cricket equipment"}
              </p>

              <h2
                className={`${barlow.className} mb-6 text-4xl font-bold uppercase leading-none tracking-tight xl:text-5xl`}
              >
                {activeMenu === "bats"
                  ? "Find your next bat."
                  : "Gear up for the game."}
              </h2>

              <div className="border-t border-black/10">
                {(activeMenu === "bats" ? batLinks : cricketLinks).map(
                  (item, index) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenus}
                      className="group flex items-center justify-between border-b border-black/10 py-3.5 transition-colors hover:pl-2"
                    >
                      <span
                        className={`${barlow.className} text-xl font-semibold uppercase tracking-wide xl:text-2xl`}
                      >
                        {item.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </Link>
                  )
                )}
              </div>

              <Link
                href={
                  activeMenu === "bats"
                    ? LINKS.cricketBats
                    : LINKS.cricketProducts
                }
                onClick={closeMenus}
                className={`${inter.className} mt-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4`}
              >
                Shop the full collection
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Right-side image feature tiles */}
            <div className="col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <p
                  className={`${inter.className} text-[10px] font-semibold uppercase tracking-[0.16em] text-black/45`}
                >
                  {activeMenu === "bats"
                    ? "The bat collection"
                    : "Made for the crease"}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFeatureIndex(
                        (index) => (index + featureTiles.length - 1) % featureTiles.length
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white"
                    aria-label="Previous featured collection"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFeatureIndex((index) => (index + 1) % featureTiles.length)
                    }
                    className="flex h-8 w-8 items-center justify-center border border-black/15 transition-colors hover:bg-black hover:text-white"
                    aria-label="Next featured collection"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {currentFeatures.map((tile, index) => (
                  <Link
                    key={`${featureIndex}-${tile.title}`}
                    href={activeMenu === "bats" ? LINKS.cricketBats : tile.href}
                    onClick={closeMenus}
                    className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-red-600 p-5 xl:min-h-[310px] xl:p-7"
                  >
                    <div className="relative z-10">
                      <p
                        className={`${inter.className} text-[9px] font-semibold uppercase tracking-[0.12em] text-black/55`}
                      >
                        {tile.eyebrow}
                      </p>
                    </div>

                    <img
                      src={tile.image ?? undefined}
                      alt=""
                      className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-[1.04] xl:p-7"
                    />

                    <div className="relative z-10 mt-auto flex items-end justify-between gap-2">
                      <div className="bg-white/90 px-3 py-2 backdrop-blur-sm">
                        <h3
                          className={`${barlow.className} text-2xl font-bold uppercase leading-none xl:text-3xl`}
                        >
                          {activeMenu === "bats" && index === 0
                            ? "Choose your bat."
                            : tile.title}
                        </h3>
                        <p
                          className={`${inter.className} mt-1 text-[10px] text-black/65`}
                        >
                          {tile.description}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#ff4438] text-black transition-transform group-hover:translate-x-1">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2">
                {featureTiles.map((tile, index) => (
                  <button
                    key={tile.title}
                    type="button"
                    onClick={() => setFeatureIndex(index)}
                    aria-label={`Show feature ${index + 1}`}
                    className={`h-[3px] transition-all ${
                      index === featureIndex
                        ? "w-10 bg-[#ff4438]"
                        : "w-5 bg-black/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile navigation */}
        <div
          className={`mt-2 overflow-hidden border border-black/10 bg-white text-black shadow-[0_12px_30px_rgba(0,0,0,0.10)] transition-[max-height,opacity] duration-300 lg:hidden ${
            mobileOpen
              ? "max-h-[80vh] overflow-y-auto opacity-100"
              : "pointer-events-none max-h-0 opacity-0"
          }`}
          aria-hidden={!mobileOpen}
        >
          <nav className="px-5 py-3" aria-label="Mobile navigation">
            <Link
              href={LINKS.cricketBats}
              onClick={closeMenus}
              className={`${barlow.className} flex items-center justify-between border-b border-black/10 py-4 text-xl font-bold uppercase`}
            >
              Cricket Bats
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <div className="border-b border-black/10 py-3">
              <p
                className={`${inter.className} mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/45`}
              >
                Bat types
              </p>
              {batLinks.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className="block py-2 text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="border-b border-black/10 py-3">
              <Link
                href={LINKS.cricketProducts}
                onClick={closeMenus}
                className={`${barlow.className} mb-2 flex items-center justify-between text-xl font-bold uppercase`}
              >
                All Cricket Products
                <ArrowUpRight className="h-4 w-4" />
              </Link>

              {cricketLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className="block py-2 text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {[
              { label: "Shoes", href: LINKS.shoes },
              { label: "Paddle Tennis", href: LINKS.paddleTennis },
              { label: "Contact", href: LINKS.contact },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={`${barlow.className} flex items-center justify-between border-b border-black/10 py-4 text-xl font-bold uppercase last:border-b-0`}
              >
                {item.label}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <ProductSearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
