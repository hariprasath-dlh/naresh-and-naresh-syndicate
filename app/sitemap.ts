import { production, origin } from "../data/environment";
import { machines, showroom, machineUrl, familySlug } from "../data/sewing";
export default function sitemap() {
  return production ? [{ url: origin + "/" }, { url: origin + "/about-us" }, { url: origin + "/our-service" }, ...[showroom, machineUrl(familySlug), ...machines.map(m=>machineUrl(m.slug))].map(path=>({url:origin+path}))] : [];
}
