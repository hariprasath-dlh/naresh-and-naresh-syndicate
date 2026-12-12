import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import {breadcrumbs} from "../../data/sewing";
import {origin} from "../../data/environment";
import {furniture} from "../../data/furniture";
import {Workspace} from "./Workspace";
import "./furniture.css";
const title="Garment Industry Furniture in Tiruppur | Naresh & Naresh Syndicate";
const description="Explore garment industry furniture in Tiruppur, including butterfly tables, checking tables, cutting tables, benches and stools. Enquire about your furniture requirements.";
export const metadata={title,description,alternates:{canonical:"/furniture"},openGraph:{title,description,url:"/furniture",type:"website",locale:"en_IN",images:[furniture[0].image]}};
export default function Furniture(){
 const url=origin+"/furniture";
 const graph={"@context":"https://schema.org","@graph":[{"@type":"CollectionPage",name:"Furniture",url,description,mainEntity:{"@type":"ItemList",itemListElement:furniture.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,url:url+"#"+item.id}))}},breadcrumbs([["Furniture","/furniture"]])]};
 return <><Nav/><main id="main" className="wrap furniture-page"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph)}}/>
 <h1>Furniture</h1><p className="furniture-tagline">Better Workspaces. Smoother Production.</p><p>Explore garment industry furniture from Naresh &amp; Naresh Syndicate, Tiruppur. From fabric cutting and garment checking tables to workplace seating, find furniture suited to your production requirements.</p><Workspace/></main><Footer/></>
}
