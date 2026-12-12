import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import {Heading} from "../../components/Heading";
import {business} from "../../data/business";
import {origin} from "../../data/environment";
import {categories} from "../../data/site";
import offerings from "./offerings.json";
import {ServiceDial,ServiceEvents,Stack} from "./Motion";
import "./service.css";

const title="Garment Machinery Sales & Service in Tiruppur | Naresh & Naresh Syndicate";
const description="Garment machinery sales, ironing equipment, spare parts, furniture and technical service in Tiruppur. Enquire with Naresh & Naresh Syndicate.";
const path="/our-service";
export const metadata={title,description,alternates:{canonical:path},openGraph:{title,description,type:"website",locale:"en_IN",url:path,images:["/images/logo.png"]}};
const overview:Record<string,string>={"garment-machinery":categories[0].url,"ironing-equipment":categories[1].url,"garment-furniture":categories[2].url};
const enquiry=(id:string)=>"/contact?service="+encodeURIComponent(id);
export default function OurService(){
  const url=new URL(path,origin).href;
  const serviceId=url+"#supply-and-support";
  const graph={"@context":"https://schema.org","@graph":[business,
    {"@type":"WebPage","@id":url,url,name:title,description,mainEntity:{"@id":serviceId},breadcrumb:{"@id":url+"#breadcrumbs"}},
    {"@type":"Service","@id":serviceId,name:"Garment machinery sales, supply and technical support",provider:{"@id":business["@id"]},areaServed:"Tiruppur",hasOfferCatalog:{"@type":"OfferCatalog",name:"Machinery, equipment, spares and furniture",itemListElement:offerings.map(item=>({"@type":"OfferCatalog",name:item.name,itemListElement:item.items}))}},
    {"@type":"BreadcrumbList","@id":url+"#breadcrumbs",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:origin+"/"},{"@type":"ListItem",position:2,name:"Our Service",item:url}]}]};
  return <><ServiceEvents/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph)}}/><Nav/>
    <main className="service-page wrap" id="main">
      <section className="service-intro"><div><p className="over">From machinery to maintenance.</p><h1>Our Service.</h1><h2>Supporting Every Stage of Garment Production.</h2>
        <p>Naresh &amp; Naresh Syndicate provides garment machinery, ironing equipment, machine spare parts and garment furniture in Tiruppur.</p>
        <p>From selecting the right equipment to finding suitable spare parts and technical support, we help customers meet their everyday production requirements.</p>
      </div><ServiceDial/></section>
      <nav className="service-jumps" aria-label="Service index">{offerings.map((item,i)=><a href={"#"+item.id} key={item.id} data-service={item.id} data-service-event="service_category_click"><small>0{i+1}</small>{item.name}</a>)}</nav>
      <Stack>{offerings.map((item,i)=><section className="index-card" id={item.id} key={item.id} aria-labelledby={item.id+"-title"} style={{zIndex:i+1}} tabIndex={-1}>
        <div className="index-number" aria-hidden="true">0<span>{i+1}</span></div>
        <div className="index-body"><p className="over">{item.line}</p><h2 id={item.id+"-title"}>{item.name}</h2>
        <div className="index-detail"><div>{item.paragraphs.map(p=><p key={p}>{p}</p>)}</div><div><h3>{item.listHeading}</h3><ul>{item.items.map(entry=><li key={entry}>{entry}</li>)}</ul></div></div>
        <div className="index-actions">{item.buttons.map((label,j)=>{
          const destination = j===0 ? overview[item.id] : undefined;
          return <a className="btn" key={label} href={destination || enquiry(item.id)} data-service={item.id} data-service-event={destination?"service_category_click":"service_enquiry_click"}>{label}</a>;
        })}</div></div></section>)}</Stack>
      <section className="service-support"><div><Heading line="Beyond the purchase." title="Support for Your Machinery Needs."/>
        <p>With experience in the garment machinery industry since 1992, we understand the importance of finding suitable equipment, spare parts and technical assistance.</p>
        <p>Whether you are purchasing new machinery, looking for replacement components or facing machinery-related difficulties, contact our team to discuss your requirements.</p>
      </div><div className="support-year"><strong>1992</strong><p>Industry experience since 1992</p><ul>{["Machinery Sales","Spare Parts Supply","Technical Support"].map(label=><li key={label}>{label}</li>)}</ul></div></section>
      <section className="service-enquiry"><Heading line="Tell us what your business needs." title="Let's Find the Right Solution."/>
        <p>Looking for garment machinery, ironing equipment, machine spare parts, furniture or technical service in Tiruppur?</p>
        <p>Share your requirements with our team to discuss suitable options for your business.</p>
        <a href={enquiry("general")} className="btn" data-service-event="service_enquiry_click" data-service="general">Send an Enquiry</a>
      </section>
    </main><Footer/></>;
}
