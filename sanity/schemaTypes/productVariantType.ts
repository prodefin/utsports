import { defineField, defineType } from "sanity";

export const productVariantType = defineType({
  name: "productVariant",
  title: "Product Variant",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Variant title", type: "string" }),
    defineField({ name: "sku", title: "SKU", type: "string" }),
    defineField({ name: "price", title: "Price", type: "number", validation: (rule) => rule.min(0) }),
    defineField({ name: "compareAtPrice", title: "Compare-at price", type: "number", validation: (rule) => rule.min(0) }),
    defineField({ name: "stock", title: "Stock quantity", type: "number", initialValue: 0, validation: (rule) => rule.min(0).integer() }),
    defineField({ name: "barcode", title: "Barcode", type: "string" }),
    defineField({
      name: "options",
      title: "Options",
      type: "array",
      of: [{
        type: "object",
        name: "variantOption",
        fields: [
          defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
          defineField({ name: "value", type: "string", validation: (rule) => rule.required() }),
        ],
      }],
    }),
    defineField({ name: "image", title: "Variant image", type: "image", options: { hotspot: true } }),
  ],
  preview: {
    select: { title: "title", subtitle: "sku" },
    prepare({ title, subtitle }) { return { title: title || "Variant", subtitle: subtitle || "No SKU" }; },
  },
});
