import { production, origin } from "../data/environment";
export default function sitemap() {
  return production ? [{ url: origin + "/" }, { url: origin + "/about-us" }, { url: origin + "/our-service" }] : [];
}
