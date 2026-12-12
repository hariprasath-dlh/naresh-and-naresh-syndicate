import { Nav } from "../../components/Nav";
import { Footer } from "../../components/Footer";
import { Brands } from "../../components/Brands";
import { ApprovedReviews } from "../../components/ApprovedReviews";
import { PaperFrame } from "../../components/PaperFrame";
import { Heading } from "../../components/Heading";
import { business } from "../../data/business";
import { categories } from "../../data/site";
import { origin } from "../../data/environment";
import "./about.css";

const title = "About Naresh & Naresh Syndicate";
const description = "Established in 1992, Naresh & Naresh Syndicate supplies industrial sewing machines, garment machinery and spare parts in Tiruppur, Tamil Nadu.";
const path = "/about-us";
export const metadata = {
  title, description, alternates: {canonical:path},
  openGraph:{title,description,type:"website",locale:"en_IN",url:path,images:["/images/about page company home img.webp"]},
};
const offers = [
  ["Sewing Machines","High-speed industrial machines, domestic sewing machines, zigzag, embroidery, overlock and bag-closing machines."],
  ["Ironing Equipment","Vacuum ironing tables, steam generators, boilers and stain-removing equipment."],
  ["Garment Furniture","Cutting tables, checking tables and other garment production furniture."],
  ["Other Machinery","Supporting equipment for garment production operations."],
  ["Spare Parts & Accessories","Machine components and accessories for everyday machinery requirements."],
];
const features = [
  ["Quality at the Right Price","Practical machinery options that balance quality and affordability."],
  ["Easy to Operate","Equipment designed for convenient everyday operation."],
  ["Robust Design","Strong machine designs suited to production requirements."],
  ["Durable Construction","Machinery built to handle regular working conditions."],
  ["Customer-Focused Selection","Equipment options based on individual production needs."],
];
export default function About(){
 const url = new URL(path,origin).href;
 const schema={"@context":"https://schema.org","@graph":[{...business,"@type":["Organization","LocalBusiness"],foundingDate:"1992",founder:{"@type":"Person",name:"S. Srinivasan"}},{"@type":"AboutPage","@id":url+"#page",url,name:title,description,about:{"@id":business["@id"]},breadcrumb:{"@id":url+"#breadcrumbs"}},{"@type":"BreadcrumbList","@id":url+"#breadcrumbs",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:origin+"/"},{"@type":"ListItem",position:2,name:"About Us",item:url}]}]};
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><Nav/><main className="wrap legacy" id="main">
   <section className="legacy-pair"><div><p className="over">Built on experience. Driven by trust.</p><h1>About Us.</h1>
     <h2>Three Decades of Experience. One Commitment to Quality.</h2>
     <p>Naresh &amp; Naresh Syndicate is a garment machinery supplier in Tiruppur, Tamil Nadu, established in 1992 by Mr. S. Srinivasan.</p>
     <p>We supply industrial and domestic sewing machines, garment equipment, accessories and spare parts to meet a wide range of production needs.</p>
     <p>Our focus is simple — helping customers find the right machinery, with quality products and dependable support.</p></div>
     <PaperFrame priority filename="about page company home img.webp" width={1024} height={768} alt="Naresh & Naresh Syndicate storefront with machinery and supplier signs"/></section>
   <section className="journey"><div><strong className="year">19<span>92</span></strong><p>The year our journey began.</p></div><div>
     <Heading line="A journey shaped by dedication." title="Our Story."/>
     <p>Founded by Mr. S. Srinivasan, Naresh &amp; Naresh Syndicate has spent more than three decades serving the garment machinery industry.</p>
     <p>Our experience has shaped the way we understand customer needs, source machinery and provide practical solutions for businesses.</p>
     <p>Customer feedback continues to guide our commitment to quality and service.</p></div></section>
   <section><Heading line="The right equipment for every requirement." title="Machinery That Moves Your Business."/>
     <p>We source machinery from manufacturers around the world, offering equipment for different garment production requirements.</p>
     <ol className="offer-list">{offers.map(([name,desc],index)=><li key={name}><a href={categories[index]?.url || "/our-service"}><span>0{index+1}</span><h3>{name}</h3><p>{desc}</p><b aria-hidden="true">↗</b></a></li>)}</ol><a href="/#categories" className="btn">Explore Our Products</a></section>
   <section><Heading line="Quality in every detail." title="What Makes Our Machinery Stand Out?"/>
     <ol className="quality-list">{features.map(([name,desc],index)=><li key={name}><small>0{index+1}</small><h3>{name}</h3><p>{desc}</p></li>)}</ol></section>
   <section className="legacy-pair"><PaperFrame filename="about-slide-08.webp" width={1280} height={852} alt="Group standing beside sewing machinery at the Naresh & Naresh Syndicate exhibition booth"/><div>
     <Heading line="Beyond business. Building relationships." title="Our Customers Come First."/>
     <p>We believe that supplying machinery is only the beginning of a customer relationship.</p><p>We aim to support customers when machinery-related difficulties arise and help them find suitable solutions.</p><p>By listening to customer feedback, we continue to improve our approach to product selection, quality and service.</p>
     <a className="btn" href="/our-service">Explore Our Services</a></div></section>
   <section className="legacy-enquiry"><Heading line="Your next step starts with a conversation." title="Let's Find the Right Machinery for Your Business."/>
     <p>Looking for industrial sewing machines, garment equipment, spare parts or technical support in Tiruppur?</p><p>Connect with our team to discuss your requirements and explore suitable machinery options.</p>
     <a className="btn" href="mailto:mail@nareshsyndicate.com?subject=Garment%20machinery%20enquiry">Enquire Now</a> <a className="btn" href="#contact">Contact Our Team</a></section>
   <Brands/><ApprovedReviews/></main><Footer/></>;
}
