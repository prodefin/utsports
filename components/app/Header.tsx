
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Barlow_Condensed, Inter } from "next/font/google";
import { ProductSearchOverlay } from "@/components/app/ProductSearchOverlay";
import {  usePathname } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBasket,
  X,
  Pause,
  Play,
} from "lucide-react";
import { useRouter } from "next/navigation";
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

const navItems = [
  { label: "Shop", href: "/products" },
  { label: "Cricket", href: "/products?category=cricket" },
  { label: "Football", href: "/products?category=football" },
  { label: "Accessories", href: "/products?category=accessories" },
];

const announcements = [
  {
    text: "Free standard shipping on orders over $75",
    href: "/products",
  },
  {
    text: "Find your edge. Gear up for the game.",
    href: "/products",
  },
  {
    text: "Explore the latest cricket equipment",
    href: "/?category=cricket",
  },
];

export function Header() {
  const { openCart } = useCartActions();
  const totalItems = useTotalItems();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [announcementPlaying, setAnnouncementPlaying] = useState(true);
  const pathname = usePathname();
const isHomePage = pathname === "/";
const transparentHeader = isHomePage && !scrolled;
  useEffect(() => {
  const handleScroll = () => {
    setScrolled(window.scrollY > 40);
  };

  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });

  return () => window.removeEventListener("scroll", handleScroll);
}, []);

  useEffect(() => {
    if (!announcementPlaying) return;

    const interval = window.setInterval(() => {
      setAnnouncementIndex((current) => (current + 1) % announcements.length);
    }, 4500);

    return () => window.clearInterval(interval);
  }, [announcementPlaying]);

  const iconButton =
    "relative inline-flex h-10 w-10 items-center justify-center transition-colors duration-200";

  const announcement = announcements[announcementIndex];
  

  return (
    <>
      {/* Full-width announcement carousel */}
      <div
        className={`${inter.className} relative z-[60] flex h-[42px] items-center justify-center bg-[#ff4438] px-12 text-center text-[11px] font-semibold text-black sm:h-[44px] sm:text-xs`}
      >
        <Link
          key={announcement.text}
          href={announcement.href}
          className="animate-in fade-in duration-300 underline underline-offset-2 decoration-[1px] hover:opacity-70"
        >
          {announcement.text}
        </Link>

        <button
          type="button"
          onClick={() => setAnnouncementPlaying((playing) => !playing)}
          className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center transition-opacity hover:opacity-60 sm:right-5"
          aria-label={
            announcementPlaying
              ? "Pause announcements"
              : "Resume announcements"
          }
          title={announcementPlaying ? "Pause announcements" : "Play announcements"}
        >
          {announcementPlaying ? (
            <Pause className="h-[13px] w-[13px] fill-current" strokeWidth={2.5} />
          ) : (
            <Play className="h-[13px] w-[13px] fill-current" strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Main navigation */}
      <header
        className={`fixed inset-x-0 top-[40px] z-50 px-0 transition-all duration-500 ease-out sm:top-[40px] ${
  isHomePage && scrolled ? "px-3 pt-2 -mt-10" : ""
}`}
      >
        <div
          
className={`relative mx-auto flex h-[50px] max-w-full items-center justify-between px-5 transition-all duration-500 ease-out sm:px-8 lg:px-10 ${
  transparentHeader
    ? "border border-transparent bg-transparent text-white"
    : "border border-black/[0.04] bg-white/95 text-black shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl"
}`}

        >
          {/* Left navigation */}
          <nav
            className={`${inter.className} hidden items-center gap-4 lg:flex xl:gap-5`}
            aria-label="Main navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-[9px] uppercase font-medium tracking-[0.04em] transition-opacity duration-200 hover:opacity-60"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className={`${iconButton} lg:hidden`}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.8} />
            ) : (
              <Menu className="-ml-8 h-5 w-5" strokeWidth={1.8} />
            )}
          </button>

          {/* Centered wordmark */}
          <Link
            href="/"
            aria-label="UTSports home"
            className={`${barlow.className} absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[20px] font-bold uppercase leading-none tracking-tight sm:text-2xl`}
          >
            UTSPORTS
          </Link>

          {/* Search and cart */}
          
{/* Search and cart */}
<div className="ml-auto flex items-center gap- sm:gap-3 -mr-3 sm:mr-0">
  <button
    type="button"
    onClick={() => setSearchOpen(true)}
    className="group flex h-8 w-8 items-center justify-center transition-opacity duration-200 hover:opacity-60"
    aria-label="Search products"
  >
    <Search
      className="h-[17px] w-[17px] transition-transform duration-200 group-hover:scale-105"
      strokeWidth={1.6}
    />
  </button>

  <button
    type="button"
    onClick={openCart}
    className="group relative flex h-8 w-8 items-center justify-center transition-opacity duration-200 hover:opacity-60"
    aria-label={`Open cart (${totalItems} items)`}
  >
    <ShoppingBasket
  className="h-[20px] w-[20px] transition-opacity duration-200 group-hover:opacity-60 "
  strokeWidth={1.4}
/>

    {totalItems > 0 && (
      <span className="absolute right-[2px] top-[1px] flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#e53935] px-1 text-[9px] font-semibold leading-none text-white ring-2 ring-white">
        {totalItems > 99 ? "99+" : totalItems}
      </span>
    )}
  </button>
</div>

        </div>

        {/* Mobile navigation panel */}
        <div
          className={`grid overflow-hidden bg-white text-black shadow-lg transition-all duration-300 ease-in-out lg:hidden ${
            mobileOpen
              ? "mt-2 grid-rows-[1fr] rounded-xl opacity-100"
              : "mt-0 grid-rows-[0fr] rounded-xl opacity-0"
          }`}
          aria-hidden={!mobileOpen}
        >
          <nav className="min-h-0 overflow-hidden">
            <div className="flex flex-col px-6 py-3">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  tabIndex={mobileOpen ? 0 : -1}
                  className={`${barlow.className} border-b border-black/5 py-4 text-lg font-bold uppercase tracking-[0.08em] last:border-b-0`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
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
