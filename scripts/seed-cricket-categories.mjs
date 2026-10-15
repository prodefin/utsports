
import { createClient } from "@sanity/client";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token =
  process.env.SANITY_API_WRITE_TOKEN ||
  process.env.SANITY_API_TOKEN;

if (!projectId || !dataset || !token) {
  throw new Error("Missing Sanity configuration or write token.");
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2025-02-19",
  useCdn: false,
});

const categories = [
  { _id: "category-cricket-bats", title: "Cricket Bats", slug: "cricket-bats" },
  { _id: "category-batting-gloves", title: "Batting Gloves", slug: "batting-gloves" },
  { _id: "category-cricket-pads", title: "Cricket Pads", slug: "cricket-pads" },
  { _id: "category-cricket-helmets", title: "Cricket Helmets", slug: "cricket-helmets" },
  { _id: "category-cricket-shoes", title: "Cricket Shoes", slug: "cricket-shoes" },
  { _id: "category-cricket-bags", title: "Cricket Bags", slug: "cricket-bags" },
  { _id: "category-cricket-accessories", title: "Cricket Accessories", slug: "cricket-accessories" },
];

async function main() {
  for (const category of categories) {
    await client.createOrReplace({
      _type: "category",
      ...category,
      slug: {
        _type: "slug",
        current: category.slug,
      },
    });

    console.log(`Created: ${category.title}`);
  }

  console.log(`\nDone! Created ${categories.length} cricket categories.`);
}

main().catch((error) => {
  console.error("Category import failed:", error);
  process.exitCode = 1;
});
