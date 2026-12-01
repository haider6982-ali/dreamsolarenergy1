/**
 * Special `source` tags stored in the `inquiries` table when Phase 2 tables
 * (`orders`, `projects`, `blogs`) have not yet been migrated.
 */
export const CMS_FALLBACK_SOURCES = {
  ORDER: "ecommerce_order",
  PROJECT: "cms_project",
  BLOG: "cms_blog",
} as const;

export const INTERNAL_INQUIRY_SOURCES = [
  CMS_FALLBACK_SOURCES.ORDER,
  CMS_FALLBACK_SOURCES.PROJECT,
  CMS_FALLBACK_SOURCES.BLOG,
] as const;

export const INTERNAL_SOURCES_POSTGREST_LIST = `(${INTERNAL_INQUIRY_SOURCES.map(
  (s) => `"${s}"`
).join(",")})`;

export const DEFAULT_PRODUCT_IMAGE = "/images/tier1-hardware-equipment.jpg";
export const DEFAULT_BLOG_IMAGE = "/images/smart-hybrid-inverter.jpg";
export const DEFAULT_PROJECT_IMAGE = "/images/residential-solar.jpg";
