import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@sanity/client";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const csvPath = process.argv.find((arg) => arg.toLowerCase().endsWith(".csv"));
const execute = process.argv.includes("--execute");
const skipImages = process.argv.includes("--skip-images");
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || process.env.SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN;

if (!csvPath) {
  console.error('Usage: node .\\scripts\\import-shopify-to-sanity.mjs "path\\to\\products_export.csv" [--execute] [--skip-images]');
  process.exit(1);
}
if (!projectId || !dataset || !token) {
  console.error("Missing Sanity project ID, dataset, or write token. Check .env.local.");
  process.exit(1);
}

const client = createClient({ projectId, dataset, token, apiVersion: "2025-02-19", useCdn: false });

// CSV parser supports quoted commas, escaped quotes, and newlines inside quoted fields.
function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += ch;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows.shift().map((h) => h.replace(/^\uFEFF/, "").trim());
  return rows.filter((r) => r.some((v) => v.trim() !== "")).map((r) => Object.fromEntries(headers.map((h, i) => [h, (r[i] ?? "").trim()])));
}

const val = (row, key) => (row[key] ?? "").trim();
const num = (value) => {
  if (value == null || String(value).trim() === "") return null;
  const parsed = Number(String(value).replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
};
const unique = (items) => [...new Set(items.filter(Boolean))];
const slugify = (text) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90) || "sports-equipment";
const htmlToText = (html) => html
  .replace(/<\s*(br|\/p|\/div|\/li|\/h[1-6])\s*[^>]*>/gi, "\n")
  .replace(/<[^>]*>/g, " ")
  .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
  .replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
function inferCategories(row) {
  const pathText = val(row, "Product Category");
  const leaf = pathText
    .split(">")
    .map((s) => s.trim())
    .filter(Boolean)
    .at(-1) || "";

  const title = `${val(row, "Title")} ${val(row, "Tags")} ${val(row, "Product Type")}`.toLowerCase();

  let category = "";

  if (leaf && !/^uncategorized$/i.test(leaf) && !/^sporting goods$/i.test(leaf)) {
    category = leaf;
  } else if (/batting glove|cricket glove|gloves & mitts/.test(title)) {
    category = "Cricket Gloves";
  } else if (/leg guard|batting pad|cricket pad/.test(title)) {
    category = "Cricket Pads";
  } else if (/helmet/.test(title)) {
    category = "Cricket Helmets";
  } else if (/cricket ball|tape ball|tennis ball/.test(title)) {
    category = "Cricket Balls";
  } else if (/cricket bat|willow bat|tape-ball bat|tape ball bat/.test(title)) {
    category = "Cricket Bats";
  } else if (/cricket shoe|cricket footwear/.test(title)) {
    category = "Cricket Shoes";
  } else if (/cricket/.test(title)) {
    category = "Cricket Equipment";
  } else {
    category = leaf || "Other Sports Equipment";
  }

  const categories = [category];

  // All cricket products also appear in the main Cricket category.
  if (
    /cricket|batting glove|batting pad|cricket shoe|willow bat|tape ball/.test(title) ||
    /cricket/i.test(pathText)
  ) {
    categories.push("Cricket");
  }

  return [...new Set(categories)];
}

function inferBrand(row) {
  const vendor = val(row, "Vendor").trim();
  const text = `${vendor} ${val(row, "Title")} ${val(row, "Tags")}`;

  if (/\bIHSAN\b/i.test(text)) return "IHSAN";
  if (/\bCA\b/i.test(vendor) || /\bCA\s+(?:sports|cricket|bat|bats)\b/i.test(text)) return "CA";
  if (/\bMB\b/i.test(vendor) || /\bMB\s+(?:sports|cricket|bat|bats)\b/i.test(text)) return "MB";

  return vendor || undefined;
}
function rowHasVariantData(row) {
  return ["Option1 Value", "Option2 Value", "Option3 Value", "Variant SKU", "Variant Price", "Variant Inventory Qty"]
    .some((key) => val(row, key) !== "");
}

const csv = await fs.readFile(path.resolve(csvPath), "utf8");
const rows = parseCSV(csv);
if (!rows.length) throw new Error("CSV contains no data rows.");

// Shopify writes Status on the product's primary row; continuation rows inherit that product's status.
const activeHandles = new Set(rows.filter((r) => val(r, "Status").toLowerCase() === "active").map((r) => val(r, "Handle")).filter(Boolean));
const grouped = new Map();
for (const row of rows) {
  const handle = val(row, "Handle");
  if (!handle || !activeHandles.has(handle)) continue;
  if (!grouped.has(handle)) grouped.set(handle, []);
  grouped.get(handle).push(row);
}

const products = [];
for (const [handle, productRows] of grouped) {
  const primary = productRows.find((r) => val(r, "Title")) || productRows[0];
  const name = val(primary, "Title") || handle;
  const variantRows = productRows.filter(rowHasVariantData);
  const variants = [];
  for (const [index, row] of variantRows.entries()) {
    const options = [1, 2, 3].map((n) => ({ name: val(row, `Option${n} Name`), value: val(row, `Option${n} Value`) }))
      .filter((option) => option.name && option.value);
    const optionTitle = options.filter((o) => !(o.name.toLowerCase() === "title" && o.value.toLowerCase() === "default title"))
      .map((o) => o.value).join(" / ");
    const price = num(val(row, "Variant Price"));
    const stock = Math.max(0, Math.trunc(num(val(row, "Variant Inventory Qty")) ?? 0));
    const variantImageUrl = val(row, "Variant Image");
    variants.push({
      _key: `variant-${index + 1}`,
      _type: "productVariant",
      title: optionTitle || (options.length ? options.map((o) => `${o.name}: ${o.value}`).join(" / ") : "Default Title"),
      sku: val(row, "Variant SKU") || undefined,
      price: price ?? num(val(primary, "Variant Price")) ?? 0,
      compareAtPrice: num(val(row, "Variant Compare At Price")) ?? undefined,
      stock,
      barcode: val(row, "Variant Barcodes") || undefined,
      options: options.map((o, i) => ({ _key: `option-${i + 1}`, _type: "variantOption", name: o.name, value: o.value })),
      _variantImageUrl: variantImageUrl || undefined,
    });
  }
  if (!variants.length) {
    const price = num(val(primary, "Variant Price")) ?? 0;
    variants.push({ _key: "variant-1", _type: "productVariant", title: "Default Title", price, stock: Math.max(0, Math.trunc(num(val(primary, "Variant Inventory Qty")) ?? 0)), options: [] });
  }

  const imageUrls = unique(productRows.flatMap((r) => [val(r, "Image Src"), val(r, "Variant Image")]));
    products.push({
    handle,
    name,
    description: htmlToText(val(primary, "Body (HTML)")),
    categoryTitles: inferCategories(primary),
    brand: inferBrand(primary),
    price: Math.min(...variants.map((v) => v.price)),
    stock: variants.reduce((sum, v) => sum + v.stock, 0),
    variants,
    imageUrls,
    color: val(primary, "Color (product.metafields.shopify.color-pattern)"),
    material: val(primary, "Material (product.metafields.shopify.material)"),
  });
}

const categoryTitles = unique(
  products.flatMap((product) => product.categoryTitles)
).sort((a, b) => a.localeCompare(b));

const categories = categoryTitles.map((title) => ({
  _id: `category-${slugify(title)}`,
  _type: "category",
  title,
  slug: {
    _type: "slug",
    current: slugify(title),
  },
}));

console.log(`Project: ${projectId}`);
console.log(`Dataset: ${dataset}`);
console.log(`CSV rows parsed: ${rows.length}`);
console.log(`Active products: ${products.length}`);
console.log(`Variants to import: ${products.reduce((n, p) => n + p.variants.length, 0)}`);
console.log(`Categories to create: ${categories.length}`);
console.log(`Unique image URLs: ${unique(products.flatMap((p) => p.imageUrls)).length}`);
console.log(`Images will ${skipImages ? "NOT be uploaded (--skip-images)" : "be downloaded and uploaded to Sanity"}.`);

if (!execute) {
  console.log("\nDRY RUN only. No Sanity documents or assets were created.");
  console.log('After schema updates and reviewing these counts, run with --execute to import.');
  process.exit(0);
}

if (process.env.CONFIRM_SANITY_IMPORT !== "YES") {
  throw new Error('Import cancelled. Set CONFIRM_SANITY_IMPORT="YES" to confirm.');
}

const imageAssetByUrl = new Map();
const imageQueue = unique(products.flatMap((p) => p.imageUrls));
let imageDone = 0;

async function uploadImage(url) {
  if (skipImages || !url) return null;
  if (imageAssetByUrl.has(url)) return imageAssetByUrl.get(url);
  const promise = (async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Image download failed (${response.status}): ${url}`);
    const contentType = response.headers.get("content-type") || "image/jpeg";
    if (!contentType.startsWith("image/")) throw new Error(`URL did not return an image: ${url}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    const ext = contentType.split("/")[1]?.split(";")[0] || "jpg";
    const asset = await client.assets.upload("image", buffer, {
      filename: `${slugify(path.basename(new URL(url).pathname).replace(/\.[^.]+$/, "")) || "shopify-image"}.${ext}`,
      contentType,
    });
    imageDone++;
    if (imageDone % 25 === 0 || imageDone === imageQueue.length) console.log(`Images uploaded: ${imageDone}/${imageQueue.length}`);
    return asset._id;
  })();
  imageAssetByUrl.set(url, promise);
  return promise;
}

// Upload images with bounded concurrency to avoid flooding Sanity or the source CDN.
if (!skipImages) {
  let cursor = 0;
  const workers = Array.from({ length: 4 }, async () => {
    while (cursor < imageQueue.length) {
      const url = imageQueue[cursor++];
      try { await uploadImage(url); }
      catch (error) {
        imageAssetByUrl.set(url, null);
        console.warn(`Image skipped: ${url} — ${error.message}`);
      }
    }
  });
  await Promise.all(workers);
}

function imageRef(assetId, key) {
  return assetId ? { _key: key, _type: "image", asset: { _type: "reference", _ref: assetId } } : null;
}

for (const category of categories) {
  const sampleProduct = products.find((p) =>
  p.categoryTitles.includes(category.title)
);
  const firstUrl = sampleProduct?.imageUrls[0];
  const assetId = firstUrl ? await imageAssetByUrl.get(firstUrl) : null;
  const doc = { ...category };
  const image = imageRef(assetId, "category-image");
  if (image) doc.image = image;
  await client.createOrReplace(doc);
  console.log(`Category imported: ${category.title}`);
}

let imported = 0;
for (const product of products) {
  const productCategories = product.categoryTitles
  .map((title) => categories.find((category) => category.title === title))
  .filter(Boolean);
  const images = [];
  for (const [i, url] of product.imageUrls.entries()) {
    const assetId = await imageAssetByUrl.get(url);
    const image = imageRef(assetId, `image-${i + 1}`);
    if (image) images.push(image);
  }

  const variants = [];
  for (const variant of product.variants) {
    const { _variantImageUrl, ...cleanVariant } = variant;
    const variantImageAssetId = _variantImageUrl ? await imageAssetByUrl.get(_variantImageUrl) : null;
    const variantImage = imageRef(variantImageAssetId, "variant-image");
    if (variantImage) cleanVariant.image = variantImage;
    variants.push(cleanVariant);
  }

  const doc = {
    _id: `product-${slugify(product.handle)}`,
    _type: "product",
    name: product.name,
    slug: { _type: "slug", current: product.handle },
    description: product.description || undefined,
    price: product.price,
    categories: productCategories.map((category) => ({
  _type: "reference",
  _ref: category._id,
  _key: category._id,
})),
brand: product.brand,
color: product.color || undefined,
material: product.material || undefined,
    images,
    stock: product.stock,
    featured: false,
    assemblyRequired: false,
    variants,
  };
  await client.createOrReplace(doc);
  imported++;
  if (imported % 25 === 0 || imported === products.length) console.log(`Products imported: ${imported}/${products.length}`);
}

console.log(`\nImport complete: ${imported} active products, ${categories.length} categories.`);
console.log(`Image URLs attempted: ${skipImages ? 0 : imageQueue.length}. Any failed image URLs were skipped and logged above.`);
