
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@sanity/client";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const csvPath = process.argv.find((arg) => arg.toLowerCase().endsWith(".csv"));
const execute = process.argv.includes("--execute");

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  process.env.SANITY_PROJECT_ID;

const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  process.env.SANITY_DATASET;

const token =
  process.env.SANITY_API_WRITE_TOKEN ||
  process.env.SANITY_API_TOKEN;

if (!csvPath) {
  console.error(
    'Usage: node .\\scripts\\migrate-product-categories.mjs "path\\to\\products.csv" [--execute]'
  );
  process.exit(1);
}

if (!projectId || !dataset || !token) {
  console.error(
    "Missing Sanity project ID, dataset, or write token. Check .env.local."
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2025-02-19",
  useCdn: false,
});

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  if (!rows.length) return [];

  const headers = rows
    .shift()
    .map((h) => h.replace(/^\uFEFF/, "").trim());

  return rows
    .filter((r) => r.some((v) => v.trim() !== ""))
    .map((r) =>
      Object.fromEntries(
        headers.map((h, i) => [h, (r[i] ?? "").trim()])
      )
    );
}

const val = (row, key) => String(row[key] ?? "").trim();
const unique = (items) => [...new Set(items.filter(Boolean))];

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90) || "sports-equipment";

function leafCategory(row) {
  return (
    val(row, "Product Category")
      .split(">")
      .map((part) => part.trim())
      .filter(Boolean)
      .at(-1) || ""
  );
}

function isBatProduct(row) {
  const text = `${val(row, "Title")} ${val(row, "Tags")} ${val(
    row,
    "Product Category"
  )}`.toLowerCase();

  return (
    /\b(bat|bats|cricket bats)\b/.test(text) &&
    !/\bbatting gloves?\b/.test(text)
  );
}


function inferBrand(row) {
  const title = val(row, "Title").trim();
  const tags = val(row, "Tags")
    .split(",")
    .map((tag) => tag.trim().toLowerCase());
  const type = val(row, "Type").trim().toLowerCase();

  // Explicit brand in the product title takes priority over tags.
  // Avoid interpreting short abbreviations from unrelated words.
  if (/\bihsan\b|\behsan\b/i.test(title)) return "IHSAN";
  if (/\bmalik\b/i.test(title)) return "MB";

  if (/^ca(?:\s|$)|\bca\s+(?:gold|pro|plus|sports)\b/i.test(title)) {
    return "CA";
  }

  if (/^hs(?:\s|$)|\bhs\s+(?:nikka|sports)\b/i.test(title)) {
    return "HS";
  }

  // A Type field is useful only when it explicitly identifies a brand.
  if (["ihsan", "ehsan"].includes(type)) return "IHSAN";
  if (["ca"].includes(type)) return "CA";
  if (["hs"].includes(type)) return "HS";
  if (["mb", "malik"].includes(type)) return "MB";

  // Use exact brand tags only when the title doesn't contradict them.
  if (tags.includes("ihsan") || tags.includes("ehsan")) return "IHSAN";
  if (tags.includes("ca")) return "CA";
  if (tags.includes("hs")) return "HS";
  if (tags.includes("mb") || tags.includes("malik")) return "MB";
  if (tags.includes("bs")) return "BS";

  return "";
}


function inferCategoryTitles(row) {
  const titles = new Set();
  const title = val(row, "Title");
  const tags = val(row, "Tags");

  const text = `${title} ${tags}`.toLowerCase();
  const leaf = leafCategory(row);

  const isCricket = /cricket/i.test(
    `${val(row, "Product Category")} ${title} ${tags}`
  );

  const bat = isBatProduct(row);

  if (isCricket) titles.add("Cricket");

  if (bat) {
    titles.add("Cricket Bats");

    if (/\bhard[\s-]*ball\b/i.test(`${title} ${tags}`)) {
      titles.add("Hard Ball Bats");
    }

    if (/\btape[\s-]*ball\b/i.test(`${title} ${tags}`)) {
      titles.add("Tape Ball Bats");
    }

    const brand = inferBrand(row);

    if (brand) titles.add(`${brand} Bats`);

    if (/\bmids\b/i.test(`${title} ${tags}`)) {
      titles.add("MIDS Bats");
    }

    if (
      leaf &&
      !/^(uncategorized|sporting goods|cricket)$/i.test(leaf)
    ) {
      titles.add(leaf);
    }

    return [...titles];
  }

  if (
    leaf &&
    !/^(uncategorized|sporting goods|cricket)$/i.test(leaf)
  ) {
    titles.add(leaf);
  } else if (
    /batting gloves?|cricket gloves?|gloves?\s*&\s*mitts/i.test(text)
  ) {
    titles.add("Cricket Gloves & Mitts");
  } else if (
    /leg guards?|batting pads?|cricket pads?/i.test(text)
  ) {
    titles.add("Cricket Leg Guards");
  } else if (/helmet/i.test(text)) {
    titles.add("Cricket Helmets");
  } else if (
    /cricket balls?|tape[\s-]*balls?|tennis balls?/i.test(text)
  ) {
    titles.add("Cricket Balls");
  } else if (/cricket shoes?|cricket footwear/i.test(text)) {
    titles.add("Cricket Shoes");
  } else if (isCricket) {
    titles.add("Cricket Equipment");
  } else if (leaf) {
    titles.add(leaf);
  } else {
    titles.add("Other Sports Equipment");
  }

  return [...titles];
}

const csvText = await fs.readFile(path.resolve(csvPath), "utf8");
const rows = parseCSV(csvText);

if (!rows.length) {
  throw new Error("CSV contains no data rows.");
}

const activeHandles = new Set(
  rows
    .filter((row) => val(row, "Status").toLowerCase() === "active")
    .map((row) => val(row, "Handle"))
    .filter(Boolean)
);

const grouped = new Map();

for (const row of rows) {
  const handle = val(row, "Handle");

  if (!handle || !activeHandles.has(handle)) continue;

  if (!grouped.has(handle)) grouped.set(handle, []);

  grouped.get(handle).push(row);
}

const csvProducts = [];

for (const [handle, productRows] of grouped) {
  const primary =
    productRows.find((row) => val(row, "Title")) || productRows[0];

  csvProducts.push({
    handle,
    name: val(primary, "Title") || handle,
    primary,
    categoryTitles: inferCategoryTitles(primary),
    brand: inferBrand(primary),
    isBat: isBatProduct(primary),
  });
}

const categoryTitles = unique(
  csvProducts.flatMap((product) => product.categoryTitles)
).sort((a, b) => a.localeCompare(b));

const existingProducts = await client.fetch(
  `*[_type == "product" && defined(slug.current)]{
    _id,
    name,
    "slug": slug.current,
    brand,
    "oldCategoryId": category._ref,
    "existingCategoryIds": categories[]._ref
  }`
);

const productsBySlug = new Map(
  existingProducts.map((product) => [product.slug, product])
);

const matched = [];
const missing = [];

for (const product of csvProducts) {
  const existing = productsBySlug.get(product.handle);

  if (existing) {
    matched.push({ ...product, existing });
  } else {
    missing.push(product);
  }
}

const categoryDocs = categoryTitles.map((title) => ({
  _id: `category-${slugify(title)}`,
  _type: "category",
  title,
  slug: {
    _type: "slug",
    current: slugify(title),
  },
}));

const categoryIdByTitle = new Map(
  categoryDocs.map((category) => [category.title, category._id])
);

const categoryCounts = new Map();

for (const product of matched) {
  for (const title of product.categoryTitles) {
    categoryCounts.set(
      title,
      (categoryCounts.get(title) || 0) + 1
    );
  }
}

console.log("\n=== UTSPORTS CATEGORY MIGRATION — DRY RUN ===");
console.log(`Project: ${projectId}`);
console.log(`Dataset: ${dataset}`);
console.log(`CSV rows: ${rows.length}`);
console.log(`Active CSV products: ${csvProducts.length}`);
console.log(`Existing Sanity products: ${existingProducts.length}`);
console.log(`Matched products: ${matched.length}`);
console.log(`Unmatched products (will NOT be created): ${missing.length}`);
console.log(`Proposed categories: ${categoryDocs.length}`);
console.log(
  `Products classified as bats: ${
    csvProducts.filter((product) => product.isBat).length
  }`
);

console.log("\nCategory membership counts:");

for (const [title, count] of [...categoryCounts.entries()].sort(
  (a, b) => a[0].localeCompare(b[0])
)) {
  console.log(`  ${title}: ${count}`);
}

console.log("\n=== BAT TYPE AUDIT ===");

for (const product of csvProducts.filter((p) => p.isBat)) {
  const row = product.primary;
  const title = val(row, "Title");
  const tags = val(row, "Tags");
  const type = val(row, "Type");

  const mentionsTape = /\btape[\s-]*ball\b/i.test(
    `${title} ${tags} ${type}`
  );

  const mentionsHard = /\bhard[\s-]*ball\b/i.test(
    `${title} ${tags} ${type}`
  );

  console.log(
    `${title} | Tape-ball evidence: ${mentionsTape ? "YES" : "NO"} | ` +
    `Hard-ball evidence: ${mentionsHard ? "YES" : "NO"} | Tags: ${tags}`
  );
}

console.log("\nSample bat classifications:");

for (const product of csvProducts.filter((p) => p.isBat).slice(0, 25)) {
  console.log(
    `  ${product.name} -> ${product.categoryTitles.join(" | ")}${
      product.brand ? ` [brand: ${product.brand}]` : ""
    }`
  );
}

if (missing.length) {
  console.log("\nFirst unmatched products:");

  for (const product of missing.slice(0, 20)) {
    console.log(`  ${product.name} [${product.handle}]`);
  }
}

if (!execute) {
  console.log("\nDRY RUN ONLY — Sanity has not been changed.");
  console.log("Review the output before using --execute.");
  process.exit(0);
}

if (process.env.CONFIRM_CATEGORY_MIGRATION !== "YES") {
  throw new Error(
    'Migration cancelled. Set CONFIRM_CATEGORY_MIGRATION="YES" to confirm.'
  );
}

// Create missing categories without replacing existing category documents.
// Existing category images and other fields remain untouched.
for (const category of categoryDocs) {
  await client.createIfNotExists(category);
}

let updated = 0;
let skipped = 0;

for (const product of matched) {
  const generatedIds = product.categoryTitles
    .map((title) => categoryIdByTitle.get(title))
    .filter(Boolean);

  const existingIds = [
    ...(product.existing.existingCategoryIds || []),
  ];

  if (product.existing.oldCategoryId) {
    existingIds.push(product.existing.oldCategoryId);
  }

  const categoryIds = unique([...existingIds, ...generatedIds]);

  if (!categoryIds.length) {
    skipped++;
    console.warn(`Skipped ${product.name}: no categories assigned.`);
    continue;
  }

  const categoryRefs = categoryIds.map((id) => ({
    _type: "reference",
    _ref: id,
  }));

  let patch = client
    .patch(product.existing._id)
    .set({ categories: categoryRefs });

  // Only overwrite the brand if we have a confident inference.
  if (product.brand) {
    patch = patch.set({ brand: product.brand });
  }

  // Remove the old singular reference after carrying it into the array.
  if (product.existing.oldCategoryId) {
    patch = patch.unset(["category"]);
  }

  await patch.commit();
  updated++;

  if (updated % 25 === 0 || updated === matched.length) {
    console.log(`Products updated: ${updated}/${matched.length}`);
  }
}

console.log("\n=== MIGRATION COMPLETE ===");
console.log(`Categories ensured: ${categoryDocs.length}`);
console.log(`Existing products updated: ${updated}`);
console.log(`Unmatched products not created: ${missing.length}`);
console.log(`Products skipped: ${skipped}`);
console.log(
  "Product images, prices, stock, variants, and descriptions were not rewritten."
);
