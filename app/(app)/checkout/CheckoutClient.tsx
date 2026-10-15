
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import {
  useCartItems,
  useTotalPrice,
  useTotalItems,
  useCartActions,
} from "@/lib/store/cart-store-provider";
import { useCartStock } from "@/lib/hooks/useCartStock";
import { createOrder, type PaymentMethod } from "@/lib/actions/checkout";

export function CheckoutClient() {
  const router = useRouter();
  const items = useCartItems();
  const totalPrice = useTotalPrice();
  const totalItems = useTotalItems();
  const { clearCart } = useCartActions();
  const { isLoading, hasStockIssues } = useCartStock(items);

  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    postcode: "",
    country: "",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) return;

    if (!items.length) {
      toast.error("Your cart is empty.");
      return;
    }

    if (isLoading || hasStockIssues) {
      toast.error("Please resolve the stock issues before ordering.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await createOrder({
        ...form,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      if (!result.success || !result.orderNumber) {
        toast.error(result.error ?? "Could not place your order.");
        return;
      }

      clearCart();
      router.push(
        `/checkout/success?order=${encodeURIComponent(result.orderNumber)}`
      );
    } catch (error) {
      console.error("Checkout submission failed:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-zinc-300" />
        <h1 className="mt-5 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-zinc-500">
          Add products before placing an order.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <Link
        href="/"
        className="inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Continue shopping
      </Link>

      <h1 className="mb-8 mt-4 text-3xl font-bold">Checkout</h1>

      <div className="grid items-start gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <section className="rounded-lg border p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold">
              Contact information
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                Full name *
                <input
                  className={inputClass}
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                />
              </label>

              <label className="text-sm">
                Email address *
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </label>

              <label className="text-sm sm:col-span-2">
                Phone number *
                <input
                  className={inputClass}
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={40}
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="rounded-lg border p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold">Delivery address</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm sm:col-span-2">
                Address line 1 *
                <input
                  className={inputClass}
                  autoComplete="address-line1"
                  required
                  maxLength={200}
                  value={form.addressLine1}
                  onChange={(e) =>
                    updateField("addressLine1", e.target.value)
                  }
                />
              </label>

              <label className="text-sm sm:col-span-2">
                Address line 2
                <input
                  className={inputClass}
                  autoComplete="address-line2"
                  maxLength={200}
                  value={form.addressLine2}
                  onChange={(e) =>
                    updateField("addressLine2", e.target.value)
                  }
                />
              </label>

              <label className="text-sm">
                City *
                <input
                  className={inputClass}
                  autoComplete="address-level2"
                  required
                  maxLength={100}
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </label>

              <label className="text-sm">
                Postcode *
                <input
                  className={inputClass}
                  autoComplete="postal-code"
                  required
                  maxLength={30}
                  value={form.postcode}
                  onChange={(e) => updateField("postcode", e.target.value)}
                />
              </label>

              <label className="text-sm sm:col-span-2">
                Country *
                <input
                  className={inputClass}
                  autoComplete="country-name"
                  required
                  maxLength={100}
                  value={form.country}
                  onChange={(e) => updateField("country", e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="rounded-lg border p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold">Payment method</h2>

            <div className="space-y-3">
              <label className="flex cursor-pointer gap-3 rounded-lg border p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                />
                <span>
                  <span className="block font-medium">Cash on Delivery</span>
                  <span className="mt-1 block text-sm text-zinc-500">
                    Pay when your order arrives.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer gap-3 rounded-lg border p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank_transfer"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                />
                <span>
                  <span className="block font-medium">Bank Transfer</span>
                  <span className="mt-1 block text-sm text-zinc-500">
                    Your order will remain unpaid until the transfer is
                    verified.
                  </span>
                </span>
              </label>
            </div>

            {paymentMethod === "bank_transfer" && (
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                Bank transfer instructions will need to be provided by your
                store after the order is placed.
              </p>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-span-2">
          <section className="rounded-lg border p-5 sm:p-6">
            <h2 className="mb-4 text-lg font-semibold">
              Order summary ({totalItems})
            </h2>

            <div className="divide-y">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3 py-4 first:pt-0"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-zinc-100">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-zinc-500">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Subtotal</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Shipping</span>
                <span>Confirmed separately</span>
              </div>
              <div className="flex justify-between border-t pt-4 text-lg font-bold">
                <span>Order total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <p className="text-xs text-zinc-500">
                Shipping charges are not included in this total.
              </p>
            </div>

            <Button
              type="submit"
              className="mt-6 w-full"
              size="lg"
              disabled={submitting || isLoading || hasStockIssues}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Placing order...
                </>
              ) : (
                "Place Order"
              )}
            </Button>

            {isLoading && (
              <p className="mt-3 text-center text-sm text-zinc-500">
                Verifying stock...
              </p>
            )}

            {hasStockIssues && !isLoading && (
              <p className="mt-3 text-center text-sm text-red-600">
                Please update your cart to resolve stock issues.
              </p>
            )}
          </section>
        </aside>
      </div>
    </form>
  );
}
