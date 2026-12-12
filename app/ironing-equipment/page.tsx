import {equipment,ironingPath,productPath,catalogueMetadata} from "../../data/ironing";
import {breadcrumbs} from "../../data/sewing";
import {origin} from "../../data/environment";
import {EquipmentGallery} from "./EquipmentGallery";
export const metadata=catalogueMetadata;
export default function IroningEquipment(){
 const schema={"@context":"https://schema.org","@graph":[{"@type":"CollectionPage",name:"Ironing Equipment",url:origin+ironingPath,mainEntity:{"@type":"ItemList",itemListElement:equipment.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,url:origin+productPath(item.slug)}))}},breadcrumbs([["Ironing Equipment",ironingPath]])]};
 return <main id="main" className="wrap showroom iron-showroom"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
 <h1>Ironing Equipment</h1><p className="iron-lead">Give every garment the finish it deserves.</p>
 <p>Explore industrial ironing and garment finishing equipment from Naresh &amp; Naresh Syndicate, Tiruppur. Discover solutions for garment pressing, targeted stain removal and steam supply, with product enquiries and technical support information available through our team.</p>
 <section><h2>Explore Our Ironing Equipment</h2><p>Find equipment suited to your finishing workflow, from individual pressing stations to industrial steam requirements.</p>
 <EquipmentGallery items={equipment.map(({slug,name,image,card,width,height})=>({slug,name,image,card,width,height}))}/>
 <noscript><ul>{equipment.map(item=><li key={item.slug}><a href={productPath(item.slug)}>{item.name}</a></li>)}</ul></noscript></section>
 <section className="iron-editorial"><header><h2>Beyond Ironing. A Better Garment Finish.</h2>
 <p>A well-finished garment reflects the quality of the entire manufacturing process. From removing unwanted creases and treating fabric stains to maintaining a suitable steam supply, the right ironing equipment plays an important role in garment production.</p>
 <p>At Naresh &amp; Naresh Syndicate, Tiruppur, we offer industrial ironing and garment finishing equipment to support different production requirements.</p></header>
 <div><article><h3>Find the Right Equipment for Your Needs</h3><ul>
 <li><strong>Vacuum Ironing Tables:</strong> Support garment pressing by helping remove excess steam and moisture from fabrics.</li>
 <li><strong>Stain Removing Equipment:</strong> Helps treat localised fabric stains during garment finishing and quality inspection.</li>
 <li><strong>Steam Generators:</strong> Provide steam for compatible ironing and pressing equipment.</li>
 <li><strong>Oil-Fired Boilers:</strong> Support industrial steam requirements for suitable garment finishing operations.</li></ul></article>
 <article><h3>Make an Informed Choice</h3><p>Every garment production unit has different finishing requirements. Consider your fabric type, daily production volume, available workspace, steam requirements and equipment compatibility before selecting a machine.</p>
 <p>Whether you are setting up a new garment unit, expanding your production facility or replacing existing equipment, choosing the right configuration can help improve your finishing workflow.</p></article>
 <article><h3>Support Beyond Your Purchase</h3><p>Already using ironing equipment? Regular maintenance, suitable spare parts and proper operating practices are important for maintaining consistent performance.</p>
 <p>Connect with our team to discuss equipment selection, technical requirements, spare parts and available service support.</p>
 <p><strong>Let's find the right finishing solution for your business.</strong></p><a className="btn" href="/contact?service=ironing-equipment#enquiry">Contact Our Team →</a></article></div>
 </section></main>
}
