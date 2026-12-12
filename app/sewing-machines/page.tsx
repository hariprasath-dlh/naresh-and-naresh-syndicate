import {machines,metadataFor,showroom,breadcrumbs,collection,familySlug} from "../../data/sewing";
import {Gallery} from "./Gallery";
export const metadata=metadataFor("Industrial Sewing Machines","Explore industrial sewing machines, lockstitch, overlock, flatlock and specialised garment machinery from Naresh & Naresh Syndicate, Tiruppur.",showroom,machines[0].image);
export default function Showroom(){
 return <main id="main" className="wrap showroom"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@graph":[collection("Sewing Machines",showroom,machines),breadcrumbs([["Sewing Machines",showroom]])]})}}/>
 <h1>Sewing Machines</h1><p>Explore industrial sewing machines and specialised garment production equipment from Naresh &amp; Naresh Syndicate in Tiruppur. From straight stitching and seam finishing to fabric preparation and inspection, find equipment for different production requirements.</p>
 <a href={showroom+"/"+familySlug}>Browse the Lockstitch family ↗</a><Gallery items={machines} filterable/></main>
}
