import { production, origin } from "../data/environment";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: production ? origin + "/sitemap.xml" : undefined,
  };
}
