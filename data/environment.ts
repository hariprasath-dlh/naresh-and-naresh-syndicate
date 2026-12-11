export const production =
  process.env.ENABLE_INDEXING === "true" &&
  process.env.VERCEL_ENV !== "preview" &&
  process.env.SITE_URL === "https://nareshandnaresh.com";
export const origin = production
  ? "https://nareshandnaresh.com"
  : process.env.VERCEL_URL
    ? "https://" + process.env.VERCEL_URL
    : process.env.PREVIEW_URL || "http://localhost:3000";
