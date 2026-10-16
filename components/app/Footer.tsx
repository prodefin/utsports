
import Link from "next/link";
import { Barlow_Condensed, Inter } from "next/font/google";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All Cricket Products", href: "/products" },
      { label: "Cricket Bats", href: "/products?category=cricket-bats" },
      { label: "Cricket Gloves", href: "/products?category=cricket-gloves" },
      { label: "Cricket Pads", href: "/products?category=cricket-pads" },
      { label: "Cricket Helmets", href: "/products?category=cricket-helmets" },
      { label: "Cricket Shoes", href: "/products?category=cricket-shoes" },
      { label: "Cricket Kits", href: "/products?category=cricket-equipment-sets" },
      { label: "Paddle Tennis", href: "/products?category=paddle-tennis" },
    ],
  },
  {
    title: "Our Brands",
    links: [
      { label: "CA", href: "/products?brand=CA" },
      { label: "HS", href: "/products?brand=HS" },
      { label: "MB Malik", href: "/products?brand=MB" },
      { label: "Ihsan", href: "/products?brand=IHSAN" },
      { label: "BS", href: "/products?brand=BS" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "FAQs", href: "/#faq" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Returns & Exchanges", href: "/return-policy" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative isolate min-h-[360px] overflow-hidden bg-white text-black sm:min-h-[390px]">
      {/* Full-width background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/footer-bg.jpg')" }}
      />

   
      <div className="mx-auto flex min-h-[360px] max-w-[1600px] flex-col justify-end px-6 pb-5 pt-20 sm:min-h-[390px] sm:px-10 lg:px-14">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
          {/* Compact brand block */}
          <div className="col-span-2 max-w-[340px] lg:col-span-4">
            <Link
              href="/"
              className={`${barlow.className} inline-flex items-center text-2xl font-bold uppercase leading-none tracking-tight sm:text-3xl`}
            >
              UTSPORTS
            </Link>

            <p
              className={`${inter.className} mt-3 max-w-[310px] text-[11px] leading-[1.5] text-black/90 sm:text-xs`}
            >
              Your destination for quality cricket equipment and sports
              essentials from trusted brands.
            </p>
          </div>

          {/* Four compact link columns */}
          {columns.map((column, index) => (
            <div
              key={column.title}
              className={`${
                index === 0
                  ? "col-span-1 lg:col-span-2 lg:col-start-6"
                  : index === 1
                    ? "col-span-1 lg:col-span-2"
                    : index === 2
                      ? "col-span-1 lg:col-span-1"
                      : "col-span-1 lg:col-span-2"
              }`}
            >
              <h3
                className={`${inter.className} mb-3 text-[9px] font-semibold uppercase tracking-[0.08em] text-black/95 sm:text-[10px]`}
              >
                {column.title}
              </h3>

              <ul className="space-y-1">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className={`${inter.className} text-[9px] leading-[1.4] text-black/80 transition-colors hover:text-black sm:text-[10px]`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Centered copyright, like the reference */}
        <div className="mt-12 text-center">
          <p
            className={`${inter.className} text-[9px] text-black/90 sm:text-[10px]`}
          >
            © 2026 UTsports. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
