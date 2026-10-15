
"use server";

import { randomUUID } from "crypto";
import { client, writeClient } from "@/sanity/lib/client";
import { PRODUCTS_BY_IDS_QUERY } from "@/lib/sanity/queries/products";

export type PaymentMethod = "cod" | "bank_transfer";

export interface CreateOrderInput {
  items: { productId: string; quantity: number }[];
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postcode: string;
  country: string;
  paymentMethod: PaymentMethod;
}

export interface CreateOrderResult {
  success: boolean;
  orderNumber?: string;
  error?: string;
}

export async function createOrder(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  try {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const phone = input.phone?.trim();
    const addressLine1 = input.addressLine1?.trim();
    const city = input.city?.trim();
    const postcode = input.postcode?.trim();
    const country = input.country?.trim();

    if (
      !name ||
      !email ||
      !phone ||
      !addressLine1 ||
      !city ||
      !postcode ||
      !country
    ) {
      return { success: false, error: "Please complete all required fields." };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: "Please enter a valid email address." };
    }

    if (
      !["cod", "bank_transfer"].includes(input.paymentMethod) ||
      !Array.isArray(input.items) ||
      input.items.length === 0
    ) {
      return { success: false, error: "Invalid order or payment method." };
    }

    if (
      input.items.length > 100 ||
      input.items.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 100
      )
    ) {
      return { success: false, error: "Invalid product quantities." };
    }

    const ids = input.items.map((item) => item.productId);

    if (new Set(ids).size !== ids.length) {
      return { success: false, error: "Duplicate cart items were detected." };
    }

    // Always use Sanity prices and stock, not browser-supplied prices.
    const products = await client.fetch(PRODUCTS_BY_IDS_QUERY, { ids });

    const validatedItems = input.items.map((item) => {
      const product = products.find(
        (p: { _id: string }) => p._id === item.productId
      );

      if (!product) {
        throw new Error("A product is no longer available.");
      }

      if (
        typeof product.price !== "number" ||
        !Number.isFinite(product.price) ||
        product.price < 0
      ) {
        throw new Error(`Invalid price for ${product.name ?? "a product"}.`);
      }

      if (
        typeof product.stock !== "number" ||
        item.quantity > product.stock
      ) {
        throw new Error(
          `${product.name ?? "A product"} has insufficient stock.`
        );
      }

      return {
        product: { _type: "reference" as const, _ref: product._id },
        quantity: item.quantity,
        priceAtPurchase: product.price,
        lineTotal: product.price * item.quantity,
      };
    });

    const total = validatedItems.reduce(
      (sum, item) => sum + item.lineTotal,
      0
    );

    // Unique document ID also helps prevent accidental duplicate writes.
    const orderId = `order-${randomUUID()}`;
    const orderNumber = `UT-${randomUUID().slice(0, 8).toUpperCase()}`;

    const order = {
      _id: orderId,
      _type: "order",
      orderNumber,
      items: validatedItems.map(({ lineTotal, ...item }) => item),
      total,
      status: "pending",
      email,
      address: {
        name,
        line1: addressLine1,
        line2: input.addressLine2?.trim() || "",
        city,
        phone,
        postcode,
        country,
      },
      paymentMethod: input.paymentMethod,
      paymentStatus: "unpaid",
      createdAt: new Date().toISOString(),
    };

    await writeClient.createIfNotExists(order);

    return { success: true, orderNumber };
  } catch (error) {
    console.error("Create order failed:", error);

    return {
      success: false,
      error:
        error instanceof Error &&
        !error.message.includes("Insufficient") &&
        !error.message.includes("Invalid price")
          ? error.message
          : "We couldn't place your order. Please check availability and try again.",
    };
  }
}
