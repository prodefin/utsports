import { defineQuery } from "next-sanity";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants/stock";




export const BAT_BRAND_SHOWCASE_QUERY = defineQuery(`
{
  "CA": {
    "imageUrl": *[_type == "category" && slug.current == "ca-bats"][0].image.asset->url,
    "products": *[_type == "product" && brand == "CA" && references(*[_type == "category" && slug.current == "cricket-bats"]._id)]
      | order(name asc)[0...4] {
        _id, name, "slug": slug.current, price, brand,
        "imageUrl": images[0].asset->url
      }
  },
  "MB": {
    "imageUrl": *[_type == "category" && slug.current == "mb-bats"][0].image.asset->url,
    "products": *[_type == "product" && brand == "MB" && references(*[_type == "category" && slug.current == "cricket-bats"]._id)]
      | order(name asc)[0...4] {
        _id, name, "slug": slug.current, price, brand,
        "imageUrl": images[0].asset->url
      }
  },
  "IHSAN": {
    "imageUrl": *[_type == "category" && slug.current == "ihsan-bats"][0].image.asset->url,
    "products": *[_type == "product" && brand == "IHSAN" && references(*[_type == "category" && slug.current == "cricket-bats"]._id)]
      | order(name asc)[0...4] {
        _id, name, "slug": slug.current, price, brand,
        "imageUrl": images[0].asset->url
      }
  },
  "HS": {
    "imageUrl": *[_type == "category" && slug.current == "hs-bats"][0].image.asset->url,
    "products": *[_type == "product" && brand == "HS" && references(*[_type == "category" && slug.current == "cricket-bats"]._id)]
      | order(name asc)[0...4] {
        _id, name, "slug": slug.current, price, brand,
        "imageUrl": images[0].asset->url
      }
  },
  "BS": {
    "imageUrl": *[_type == "category" && slug.current == "bs-bats"][0].image.asset->url,
    "products": *[_type == "product" && brand == "BS" && references(*[_type == "category" && slug.current == "cricket-bats"]._id)]
      | order(name asc)[0...4] {
        _id, name, "slug": slug.current, price, brand,
        "imageUrl": images[0].asset->url
      }
  }
}
`);

export const COMPLETE_CRICKET_KIT_QUERY = defineQuery(`
{
  "battingGloves": {
    "categorySlug": *[
      _type == "category" &&
      lower(title) match "*batting glove*"
    ][0].slug.current,
    "products": *[
      _type == "product" &&
      references(*[
        _type == "category" &&
        lower(title) match "*batting glove*"
      ]._id) &&
      defined(slug.current) &&
      defined(images[0].asset)
    ] | order(name asc)[0...4] {
      _id,
      name,
      "slug": slug.current,
      price,
      brand,
      "imageUrl": images[0].asset->url
    }
  },
  "helmets": {
    "categorySlug": *[
      _type == "category" &&
      lower(title) match "*helmet*"
    ][0].slug.current,
    "products": *[
      _type == "product" &&
      references(*[
        _type == "category" &&
        lower(title) match "*helmet*"
      ]._id) &&
      defined(slug.current) &&
      defined(images[0].asset)
    ] | order(name asc)[0...4] {
      _id,
      name,
      "slug": slug.current,
      price,
      brand,
      "imageUrl": images[0].asset->url
    }
  },
  "glovesAndMitts": {
    "categorySlug": *[
      _type == "category" &&
      (
        lower(title) match "*glove*mitt*" ||
        lower(title) match "*mitt*"
      ) &&
      !(lower(title) match "*batting glove*")
    ][0].slug.current,
    "products": *[
      _type == "product" &&
      references(*[
        _type == "category" &&
        (
          lower(title) match "*glove*mitt*" ||
          lower(title) match "*mitt*"
        ) &&
        !(lower(title) match "*batting glove*")
      ]._id) &&
      defined(slug.current) &&
      defined(images[0].asset)
    ] | order(name asc)[0...4] {
      _id,
      name,
      "slug": slug.current,
      price,
      brand,
      "imageUrl": images[0].asset->url
    }
  },
  "legGuards": {
    "categorySlug": *[
      _type == "category" &&
      (
        lower(title) match "*leg guard*" ||
        lower(title) match "*batting pad*"
      )
    ][0].slug.current,
    "products": *[
      _type == "product" &&
      references(*[
        _type == "category" &&
        (
          lower(title) match "*leg guard*" ||
          lower(title) match "*batting pad*"
        )
      ]._id) &&
      defined(slug.current) &&
      defined(images[0].asset)
    ] | order(name asc)[0...4] {
      _id,
      name,
      "slug": slug.current,
      price,
      brand,
      "imageUrl": images[0].asset->url
    }
  },
  "shoes": {
    "categorySlug": *[
      _type == "category" &&
      lower(title) match "*shoe*"
    ][0].slug.current,
    "products": *[
      _type == "product" &&
      references(*[
        _type == "category" &&
        lower(title) match "*shoe*"
      ]._id) &&
      defined(slug.current) &&
      defined(images[0].asset)
    ] | order(name asc)[0...4] {
      _id,
      name,
      "slug": slug.current,
      price,
      brand,
      "imageUrl": images[0].asset->url
    }
  }
}
`);



const PRODUCT_FILTER_CONDITIONS = `
  _type == "product"
  && ($categorySlug == "" || count(categories[@->slug.current == $categorySlug]) > 0)
  && ($color == "" || color == $color)
  && ($material == "" || material == $material)
  && ($minPrice == 0 || price >= $minPrice)
  && ($maxPrice == 0 || price <= $maxPrice)
  && ($searchQuery == "" || name match $searchQuery + "*" || description match $searchQuery + "*")
  && ($inStock == false || stock > 0)
`;

const FILTERED_PRODUCT_PROJECTION = `{
  _id,
  name,
  "slug": slug.current,
  price,
  brand,
  "images": images[0...4]{
    _key,
    asset->{_id, url}
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  material,
  color,
  stock
}`;

const RELEVANCE_SCORE = `score(
  boost(name match $searchQuery + "*", 3),
  boost(description match $searchQuery + "*", 1)
)`;

export const ALL_PRODUCTS_QUERY = defineQuery(`*[
  _type == "product"
] | order(name asc) {
  _id,
  name,
  "slug": slug.current,
  description,
  price,
  brand,
  "images": images[]{
    _key,
    asset->{_id, url},
    hotspot
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  material,
  color,
  dimensions,
  stock,
  featured,
  assemblyRequired,
  variants
}`);

export const FEATURED_PRODUCTS_QUERY = defineQuery(`*[
  _type == "product"
  && featured == true
  && stock > 0
] | order(name asc) [0...6] {
  _id,
  name,
  "slug": slug.current,
  description,
  price,
  brand,
  "images": images[]{
    _key,
    asset->{_id, url},
    hotspot
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  stock
}`);

export const PRODUCTS_BY_CATEGORY_QUERY = defineQuery(`*[
  _type == "product"
  && count(categories[@->slug.current == $categorySlug]) > 0
] | order(name asc) {
  _id,
  name,
  "slug": slug.current,
  price,
  brand,
  "image": images[0]{
    asset->{_id, url},
    hotspot
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  material,
  color,
  stock
}`);

export const PRODUCT_BY_SLUG_QUERY = defineQuery(`*[
  _type == "product"
  && slug.current == $slug
][0] {
  _id,
  name,
  "slug": slug.current,
  description,
  price,
  brand,
  "images": images[]{
    _key,
    asset->{_id, url},
    hotspot
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  material,
  color,
  dimensions,
  stock,
  featured,
  assemblyRequired,
  variants
}`);

export const SEARCH_PRODUCTS_QUERY = defineQuery(`*[
  _type == "product"
  && (
    name match $searchQuery + "*"
    || description match $searchQuery + "*"
    || brand match $searchQuery + "*"
  )
] | score(
  boost(name match $searchQuery + "*", 3),
  boost(description match $searchQuery + "*", 1),
  boost(brand match $searchQuery + "*", 2)
) | order(_score desc) {
  _id,
  _score,
  name,
  "slug": slug.current,
  price,
  brand,
  "image": images[0]{
    asset->{_id, url},
    hotspot
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  material,
  color,
  stock
}`);

export const FILTER_PRODUCTS_BY_NAME_QUERY = defineQuery(
  `*[${PRODUCT_FILTER_CONDITIONS}] | order(name asc) ${FILTERED_PRODUCT_PROJECTION}`
);

export const FILTER_PRODUCTS_BY_PRICE_ASC_QUERY = defineQuery(
  `*[${PRODUCT_FILTER_CONDITIONS}] | order(price asc) ${FILTERED_PRODUCT_PROJECTION}`
);

export const FILTER_PRODUCTS_BY_PRICE_DESC_QUERY = defineQuery(
  `*[${PRODUCT_FILTER_CONDITIONS}] | order(price desc) ${FILTERED_PRODUCT_PROJECTION}`
);

export const FILTER_PRODUCTS_BY_RELEVANCE_QUERY = defineQuery(
  `*[${PRODUCT_FILTER_CONDITIONS}] | ${RELEVANCE_SCORE} | order(_score desc, name asc) ${FILTERED_PRODUCT_PROJECTION}`
);

export const PRODUCTS_BY_IDS_QUERY = defineQuery(`*[
  _type == "product"
  && _id in $ids
] {
  _id,
  name,
  "slug": slug.current,
  price,
  "image": images[0]{
    asset->{_id, url},
    hotspot
  },
  stock
}`);

export const LOW_STOCK_PRODUCTS_QUERY = defineQuery(`*[
  _type == "product"
  && stock > 0
  && stock <= ${LOW_STOCK_THRESHOLD}
] | order(stock asc) {
  _id,
  name,
  "slug": slug.current,
  stock,
  "image": images[0]{
    asset->{_id, url}
  }
}`);

export const OUT_OF_STOCK_PRODUCTS_QUERY = defineQuery(`*[
  _type == "product"
  && stock == 0
] | order(name asc) {
  _id,
  name,
  "slug": slug.current,
  "image": images[0]{
    asset->{_id, url}
  }
}`);

export const AI_SEARCH_PRODUCTS_QUERY = defineQuery(`*[
  _type == "product"
  && (
    $searchQuery == ""
    || name match $searchQuery + "*"
    || description match $searchQuery + "*"
    || brand match $searchQuery + "*"
    || count(categories[@->title match $searchQuery + "*"]) > 0
  )
  && ($categorySlug == "" || count(categories[@->slug.current == $categorySlug]) > 0)
  && ($material == "" || material == $material)
  && ($color == "" || color == $color)
  && ($minPrice == 0 || price >= $minPrice)
  && ($maxPrice == 0 || price <= $maxPrice)
] | order(name asc) [0...20] {
  _id,
  name,
  "slug": slug.current,
  description,
  price,
  brand,
  "image": images[0]{
    asset->{_id, url}
  },
  "categories": categories[]->{
    _id,
    title,
    "slug": slug.current
  },
  material,
  color,
  dimensions,
  stock,
  featured,
  assemblyRequired,
  variants
}`);

export const CRICKET_KITS_SHOWCASE_QUERY = defineQuery(`
  *[
    _type == "product" &&
    defined(slug.current) &&
    defined(images[0].asset) &&
    count(
      categories[
        @->title == "Cricket Kits" ||
        @->slug.current == "cricket-kits"
      ]
    ) > 0
  ]
  | order(_createdAt desc)[0...6] {
    _id,
    name,
    "slug": slug.current,
    price,
    brand,
    stock,
    "imageUrl": images[0].asset->url
  }
`);
