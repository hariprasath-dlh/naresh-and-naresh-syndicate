import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import {breadcrumbs} from "../../data/sewing";
import {origin} from "../../data/environment";
import machinery from "../../data/other-machinery.json";
import {Circuit} from "./Circuit";
import "./circuit.css";

const title="Industrial Machinery in Tiruppur | Naresh & Naresh Syndicate";
const description="Explore air compressors, stabilizers, industrial motors and computerized electric and pneumatic equipment in Tiruppur. Enquire for product details.";
const path="/other-machinery";
export const metadata={title,description,alternates:{canonical:path},openGraph:{title,description,type:"website",locale:"en_IN",url:path,images:[machinery[0].image]}};
export default function OtherMachinery(){
 const url=origin+path;
 const graph={"@context":"https://schema.org","@graph":[{"@type":"CollectionPage",url,name:"Other Machinery",description,mainEntity:{"@type":"ItemList",itemListElement:machinery.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,url:url+"#"+item.id}))}},breadcrumbs([["Other Machinery",path]])]};
 return <><Nav/><main id="main" className="wrap power-page">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph)}}/>
 <h1>Other Machinery</h1><p className="power-tagline">Powering Every Stage of Production.</p>
 <p>Explore supporting industrial machinery from Naresh &amp; Naresh Syndicate, Tiruppur. Discover equipment for compressed air supply, voltage regulation, machine operation and garment production requirements.</p>
 <Circuit>{machinery.map((item,i)=>{
   const href="/contact?machinery="+item.id+"#enquiry";
   return <section key={item.id} id={item.id} className="power-stop" aria-labelledby={item.id+"-name"}>
     <span className="power-node" aria-hidden="true"/>
     <a className="power-image" href={href} data-machine={item.id} aria-label={"Enquire about "+item.name}><img src={item.image} width={item.width} height={item.height} loading={i===0?"eager":"lazy"} alt={item.name+" for garment production"}/></a>
     <div className="power-copy"><span className="power-index">0{i+1}</span><h2 id={item.id+"-name"}>{item.name}</h2><p>{item.description}</p>
     <a className="btn" href={href} data-machine={item.id} aria-label={"Enquire Now about "+item.name}>Enquire Now <span aria-hidden="true">↗</span></a></div>
   </section>;
 })}</Circuit></main><Footer/></>;
}
