
import { createClient } from "@sanity/client";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
  process.env.SANITY_PROJECT_ID;

const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  process.env.SANITY_DATASET;

const token =
  process.env.SANITY_API_WRITE_TOKEN ||
  process.env.SANITY_API_TOKEN;

const execute = process.argv.includes("--execute");

if (!projectId || !dataset || !token) {
  throw new Error(
    "Missing Sanity project ID, dataset, or write token in .env.local."
  );
}

if (
  execute &&
  process.env.CONFIRM_SANITY_DELETE !== "YES"
) {
  throw new Error(
    'Deletion cancelled. Set CONFIRM_SANITY_DELETE="YES" to confirm.'
  );
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: "2025-02-19",
  useCdn: false,
  perspective: "raw",
});

async function main() {
  console.log(`Project: ${projectId}`);
  console.log(`Dataset: ${dataset}`);

  const documents = await client.fetch(
    '*[!(_id in path("versions.**"))]{_id, _type}'
  );

  // Remove drafts and dependent records before products/categories.
  const priority = (doc) => {
    if (doc._id.startsWith("drafts.")) return 0;
    if (doc._type === "order") return 1;
    if (doc._type === "customer") return 2;
    if (doc._type === "product") return 3;
    if (doc._type === "category") return 4;
    return 5;
  };

  const queue = [...documents].sort(
    (a, b) => priority(a) - priority(b)
  );

  console.log(`\nDocuments found: ${queue.length}`);
  console.log(
    "Types:",
    JSON.stringify(
      queue.reduce((counts, doc) => {
        counts[doc._type] = (counts[doc._type] || 0) + 1;
        return counts;
      }, {}),
      null,
      2
    )
  );

  if (!execute) {
    console.log("\nDRY RUN: Nothing was deleted.");
    console.log("Review the project, dataset, and document counts.");
    return;
  }

  let pending = queue;
  let deleted = 0;

  // Retry blocked documents after their referencing documents are removed.
  while (pending.length > 0) {
    let progress = 0;
    const blocked = [];

    for (const doc of pending) {
      try {
        await client.delete(doc._id);
        deleted++;
        progress++;
      } catch (error) {
        blocked.push(doc);
        console.warn(
          `Blocked: ${doc._id} (${doc._type}) — ${error.message}`
        );
      }
    }

    console.log(`Deleted so far: ${deleted}`);

    if (progress === 0) {
      console.error(
        "\nStopped: some documents still have references or cannot be deleted."
      );
      console.error(
        "Remaining documents:",
        blocked.map((doc) => `${doc._id} [${doc._type}]`)
      );
      process.exitCode = 1;
      return;
    }

    pending = blocked;
  }

  console.log(
    `\nReset complete. Deleted ${deleted} documents from ${dataset}.`
  );
}

main().catch((error) => {
  console.error("Reset failed:", error);
  process.exitCode = 1;
});
