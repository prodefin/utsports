
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartItems } from "@/lib/store/cart-store-provider";

interface CheckoutButtonProps {
  disabled?: boolean;
}

export function CheckoutButton({ disabled }: CheckoutButtonProps) {
  const router = useRouter();
  const items = useCartItems();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleCheckout = () => {
    console.log("Checkout clicked", {
      itemCount: items.length,
      disabled,
    });

    if (disabled || isNavigating) return;

    if (items.length === 0) {
      console.error("Cannot continue: cart is empty.");
      return;
    }

    setIsNavigating(true);

    try {
      router.push("/checkout");
    } catch (error) {
      console.error("Checkout navigation failed:", error);
      setIsNavigating(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleCheckout}
      disabled={disabled || isNavigating || items.length === 0}
      size="lg"
      className="w-full"
    >
      {isNavigating ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading checkout...
        </>
      ) : (
        <>
          Continue to Checkout
          <ArrowRight className="ml-2 h-5 w-5" />
        </>
      )}
    </Button>
  );
}
