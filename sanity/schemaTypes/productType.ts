import { PackageIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import {
  MATERIALS_SANITY_LIST,
  COLORS_SANITY_LIST,
} from "@/lib/constants/filters";

export const productType = defineType({
  name: "product",
  title: "Product",
  type: "document",
  icon: PackageIcon,

  groups: [
    { name: "details", title: "Details", default: true },
    { name: "media", title: "Media" },
    { name: "inventory", title: "Inventory" },
  ],

  fields: [
    defineField({
      name: "name",
      title: "Product Name",
      type: "string",
      group: "details",
      validation: (rule) =>
        rule.required().error("Product name is required"),
    }),

    defineField({
      name: "slug",
      type: "slug",
      group: "details",
      options: {
        source: "name",
        maxLength: 96,
      },
      validation: (rule) =>
        rule.required().error("Slug is required for URL generation"),
    }),

    defineField({
      name: "description",
      type: "text",
      group: "details",
      rows: 4,
      description: "Product description",
    }),

    defineField({
      name: "price",
      title: "Price (PKR)",
      type: "number",
      group: "details",
      description: "Price in Pakistani Rupees",
      validation: (rule) => [
        rule.required().error("Product price is required"),
        rule.positive().error("Price must be positive"),
      ],
    }),

    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      group: "details",
      of: [
        {
          type: "reference",
          to: [{ type: "category" }],
        },
      ],
      description:
        "Select every category this product belongs to.",
      validation: (rule) =>
        rule
          .required()
          .min(1)
          .error("Select at least one category"),
    }),

    defineField({
      name: "brand",
      title: "Brand",
      type: "string",
      group: "details",
      options: {
        list: [
          { title: "CA", value: "CA" },
          { title: "MB", value: "MB" },
          { title: "IHSAN", value: "IHSAN" },
          { title: "Other", value: "Other" },
        ],
      },
      description: "Manufacturer or product brand",
    }),

    defineField({
      name: "material",
      type: "string",
      group: "details",
      options: {
        list: MATERIALS_SANITY_LIST,
        layout: "radio",
      },
    }),

    defineField({
      name: "color",
      type: "string",
      group: "details",
      options: {
        list: COLORS_SANITY_LIST,
        layout: "radio",
      },
    }),

    defineField({
      name: "dimensions",
      type: "string",
      group: "details",
      description: 'e.g., "120cm x 80cm x 75cm"',
    }),

    defineField({
      name: "images",
      type: "array",
      group: "media",
      of: [
        {
          type: "image",
          options: {
            hotspot: true,
          },
        },
      ],
      validation: (rule) =>
        rule
          .min(1)
          .error("At least one image is required"),
    }),

    defineField({
      name: "stock",
      type: "number",
      group: "inventory",
      initialValue: 0,
      description: "Total stock across all variants",
      validation: (rule) => [
        rule.min(0).error("Stock cannot be negative"),
        rule.integer().error("Stock must be a whole number"),
      ],
    }),

    defineField({
      name: "featured",
      type: "boolean",
      group: "inventory",
      initialValue: false,
      description: "Show on homepage and promotions",
    }),

    defineField({
      name: "assemblyRequired",
      type: "boolean",
      group: "inventory",
      initialValue: false,
      description: "Does this product require assembly?",
    }),

    defineField({
      name: "variants",
      title: "Variants",
      type: "array",
      group: "inventory",
      of: [{ type: "productVariant" }],
      description:
        "Product variants with individual PKR prices, sizes, SKUs, and stock.",
    }),
  ],

  preview: {
    select: {
      title: "name",
      categories: "categories",
      brand: "brand",
      media: "images.0",
      price: "price",
    },
    prepare({ title, categories, brand, media, price }) {
      const categoryCount = Array.isArray(categories)
        ? categories.length
        : 0;

      const details = [
        brand,
        categoryCount > 0
          ? `${categoryCount} categor${categoryCount === 1 ? "y" : "ies"}`
          : null,
        `PKR ${price ?? 0}`,
      ].filter(Boolean);

      return {
        title,
        subtitle: details.join(" • "),
        media,
      };
    },
  },
});
