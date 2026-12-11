import { production, origin } from "../data/environment";
export default function sitemap() {
  return production ? [{ url: origin + "/" }] : [];
}
