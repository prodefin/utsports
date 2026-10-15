
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { SEARCH_PRODUCTS_QUERY } from "@/lib/sanity/queries/products";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (query.length < 2) {
    return NextResponse.json({ products: [] });
  }

  if (query.length > 100) {
    return NextResponse.json(
      { error: "Search query is too long." },
      { status: 400 },
    );
  }

  try {
    const products = await client.fetch(
      SEARCH_PRODUCTS_QUERY,
      { searchQuery: query },
      { next: { revalidate: 30 } },
    );

    return NextResponse.json({ products: products.slice(0, 6) });
  } catch (error) {
    console.error("Product search failed:", error);

    return NextResponse.json(
      { error: "Unable to search products right now." },
      { status: 500 },
    );
  }
}
