import { production, origin } from "../data/environment";
import { machines, showroom, machineUrl, familySlug } from "../data/sewing";
import {equipment,ironingPath,productPath} from "../data/ironing";
export default function sitemap() {
  return production ? [{ url: origin + "/" }, { url: origin + "/about-us" }, { url: origin + "/our-service" }, ...["/contact","/other-machinery","/furniture",ironingPath,...equipment.map(item=>productPath(item.slug)), showroom, machineUrl(familySlug), ...machines.map(m=>machineUrl(m.slug))].map(path=>({url:origin+path}))] : [];
}
