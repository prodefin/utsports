
import Link from "next/link";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Order Confirmed | Furniture Shop",
  description: "Your order has been placed successfully",
};

interface SuccessPageProps {
  searchParams: Promise<{ order?: string }>;
}

export default async function SuccessPage({
  searchParams,
}: SuccessPageProps) {
  const params = await searchParams;
  const orderNumber = params.order;

  if (!orderNumber || !/^UT-[A-F0-9]{8}$/i.test(orderNumber)) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Order confirmation</h1>
        <p className="mt-3 text-zinc-500">
          If you placed an order, please check with our store for confirmation.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Continue shopping</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <CheckCircle className="mx-auto h-16 w-16 text-green-500" />

      <h1 className="mt-5 text-3xl font-bold">Thank you for your order!</h1>

      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Your order has been submitted successfully.
      </p>

      <div className="mt-8 rounded-lg border p-6">
        <p className="text-sm text-zinc-500">Your order number</p>
        <p className="mt-2 text-xl font-bold">{orderNumber}</p>
        <p className="mt-4 text-sm text-zinc-500">
          Payment is currently unpaid. Our store will confirm your order and
          provide any required bank transfer instructions.
        </p>
      </div>

      <Button asChild className="mt-8">
        <Link href="/">
          Continue shopping
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </main>
  );
}
