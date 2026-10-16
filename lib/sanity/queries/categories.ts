import { defineQuery } from "next-sanity";

/**
 * Get all categories
 * Used for navigation and filters
 */
export const ALL_CATEGORIES_QUERY = defineQuery(`*[
  _type == "category"
] | order(title asc) {
  _id,
  title,
  "slug": slug.current,
  "image": image{
    asset->{
      _id,
      url
    },
    hotspot
  }
}`);

/**
 * Get category by slug
 */
export const CATEGORY_BY_SLUG_QUERY = defineQuery(`*[
  _type == "category"
  && slug.current == $slug
][0] {
  _id,
  title,
  "slug": slug.current,
  "image": image{
    asset->{
      _id,
      url
    },
    hotspot
  }
}`);


/**
 * Categories used by the header mega-menu.
 * Reads existing category documents and their images.
 */
export const HEADER_CATEGORIES_QUERY = defineQuery(`*[
  _type == "category"
  && defined(slug.current)
] | order(title asc) {
  _id,
  title,
  "slug": slug.current,
  "imageUrl": image.asset->url
}`);
