
"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Minus, ArrowUpRight } from "lucide-react";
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

const faqs = [
  {
    question: "Do you sell original branded products?",
    answer:
      "Yes! All our products are 100% original and sourced directly from trusted brands like CA, Ihsan, MB Malik, HS, and more. We do not sell copies or replicas.",
  },
  {
    question: "Do you ship all over Pakistan?",
    answer:
      "Yes, we offer delivery all over Pakistan through trusted courier partners. Delivery time is usually 2–5 working days, depending on your location.",
  },
  {
    question: "Do you ship internationally?",
    answer: "Yes, we offer worldwide shipping.",
  },
  {
    question: "Can I check the product before payment?",
    answer:
      "We offer Cash on Delivery (COD) for orders within Pakistan, so you can check your package before making payment.",
  },
  {
    question: "What is your return & exchange policy?",
    answer:
      "If you receive a damaged, defective, or incorrect product, you can request an exchange or return within 7 days of delivery. The product must be unused and in its original packaging.",
  },
  {
    question:
      "Do you offer discounts on international shipping if I order more than one bat?",
    answer:
      "Yes! If you order 2 or more bats for international delivery, you may be eligible for a shipping discount. Please contact us on WhatsApp to confirm the best available rate.",
  },
  {
    question: "Do you offer customization on sports gear?",
    answer:
      "Yes, we can arrange customization on selected products such as kits, shirts, and caps. Contact our support team for details.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section
      id="faq"
      className="bg-white px-5 py-20 text-black sm:px-8 sm:py-24 lg:px-12 lg:py-28"
    >
      <div className="mx-auto ">
        {/* Section heading */}
        <div className="mb-14 sm:mb-20">
          <p
            className={`${inter.className} mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-black/45`}
          >
            Frequently asked questions
          </p>

          <h2
            className={`${barlow.className} inline-block border-b border-[#ff4438] pb-1 text-5xl font-semibold uppercase leading-none tracking-tight sm:text-6xl lg:text-7xl`}
          >
            FAQ
          </h2>
        </div>

        {/* Introduction and accordion */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16 lg:grid-cols-2 lg:gap-24">
          {/* Left column */}
          <div className="flex flex-col items-start">
            <div className={`${inter.className} max-w-[390px]`}>
              <p className="text-[23px] leading-[1.42] tracking-[-0.045em] text-[#171717] sm:text-[26px] lg:text-[28px]">
                We’ve put together the most common questions we get asked
                about our sports products.
              </p>

              <p className="mt-7 text-[23px] leading-[1.42] tracking-[-0.045em] text-[#171717] sm:text-[26px] lg:text-[28px]">
                If you have a question that you can’t find here, please
                contact us directly for more information.
              </p>
            </div>

            <Link
              href="/contact"
              className={`${inter.className} group mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-red-600 px-9 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-black transition-colors duration-300 hover:bg-red-600 hover:text-white`}
            >
              Contact Us
              <ArrowUpRight
                size={14}
                strokeWidth={1.7}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          {/* Right column: FAQ accordion */}
          <div className="w-full border-t border-black/20">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const answerId = `faq-answer-${index}`;

              return (
                <div
                  key={faq.question}
                  className="border-b border-black/20"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenIndex(isOpen ? null : index)
                    }
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left sm:py-6"
                  >
                    <span
                      className={`${inter.className} text-[13px] font-medium leading-relaxed tracking-[-0.02em] sm:text-sm`}
                    >
                      {faq.question}
                    </span>

                    <span className="flex h-6 w-6 shrink-0 items-center justify-center transition-transform duration-300">
                      {isOpen ? (
                        <Minus size={17} strokeWidth={1.4} />
                      ) : (
                        <Plus size={17} strokeWidth={1.4} />
                      )}
                    </span>
                  </button>

                  <div
                    id={answerId}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`${inter.className} max-w-[600px] pb-6 pr-8 text-[13px] leading-7 text-black/65 sm:text-sm`}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
