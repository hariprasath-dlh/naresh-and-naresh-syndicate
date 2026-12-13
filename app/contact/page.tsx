import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import {bookingFromQuery} from "../../data/furniture";
import machinery from "../../data/other-machinery.json";
import {equipment} from "../../data/ironing";
import {machines} from "../../data/sewing";
import {EnquiryForm} from "./EnquiryForm";
import services from "../our-service/offerings.json";
import {ContactDetails} from "./ContactDetails";
import {ApprovedReviews} from "../../components/ApprovedReviews";
import {address,maps} from "../../data/site";
import {origin} from "../../data/environment";
import "./contact.css";
const title="Contact Naresh & Naresh Syndicate | Tiruppur";
const description="Contact Naresh & Naresh Syndicate in Tiruppur for industrial sewing machines, garment machinery, spare parts and technical service enquiries.";
export const metadata={title,description,alternates:{canonical:"/contact"},openGraph:{title,description,url:"/contact",type:"website",locale:"en_IN",images:["/images/logo.png"]}};
const schema={"@context":"https://schema.org","@graph":[{"@type":"ContactPage","@id":origin+"/contact",name:title,about:{"@id":origin+"/#business"}},{"@type":"LocalBusiness","@id":origin+"/#business",name:"Naresh & Naresh Syndicate",address,telephone:["+91 99429 15099","+91 98429 15090"],email:"mail@nareshsyndicate.com",hasMap:maps},{"@type":"BreadcrumbList",itemListElement:["Home","Contact"].map((name,i)=>({"@type":"ListItem",position:i+1,name,item:origin+(i?"/contact":"/")}))}]};
export default async function Contact({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const params=await searchParams;
 const machine=machinery.find(item=>item.id===params.machinery);
 const machineEnquiry=machine?{subject:"Product Enquiry – "+machine.name,message:"I would like to enquire about the "+machine.name+". Please share available models, technical specifications, pricing and service support details."}:null;
 const booking=bookingFromQuery(params.furniture);
 const product=machines.find(p=>p.slug===params.product);
 const iron=equipment.find(p=>p.slug===params.equipment);
 const model=product?.models.find(m=>m===params.model) || (product?.models.length===1?product.models[0]:"");
 const service=services.find(s=>s.id===params.service)?.name;
 const subject=product?["Product Enquiry –","FDM",model,product.name.replace(/^FDM /,"")].filter(Boolean).join(" "):service?service+" enquiry":"";
 const message=product?"I would like to enquire about the "+product.name+(model?" / "+model:"")+". Please provide further product information and technical support details.":service?"I would like to enquire about "+service+".":"";
 return <><Nav/><main id="main"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><section className="help-centre"><div className="wrap help-grid"><div className="help-intro"><div className="help-wall" aria-hidden="true">{["CONNECT","SUPPORT","ENQUIRE","TOGETHER"].map(word=><span key={word}>{word}<i/></span>)}</div><h1>Let's Get in Touch.</h1><h2>Need a machine? Facing a problem? We're here to help.</h2><p>From finding the right machinery to technical support and spare parts, we're here to assist you. Don't hesitate to reach out — tell us what you need, and let's find the right solution together.</p></div><EnquiryForm furnitureNames={booking?.names} key={JSON.stringify([machine?.id,booking?.names,iron?.slug,product?.slug,model,service])} animatePrefill={Boolean(iron||booking||machine||product||service)} initialSubject={machineEnquiry?.subject||booking?.subject||iron?.subject||subject} initialMessage={machineEnquiry?.message||booking?.message||iron?.message||message} product={machine?.id||(booking?"furniture":iron?.slug||product?.slug||"")} model={model}/><div className="help-directory"><ContactDetails/><strong>Your enquiry. Our attention.</strong></div></div></section><ApprovedReviews/><section className="wrap help-location"><h2>Visit our showroom</h2><iframe title="Naresh & Naresh Syndicate showroom in Tiruppur" loading="lazy" src="https://maps.google.com/maps?cid=3545111720572966121&amp;output=embed"/><div><a href={maps} target="_blank" rel="noopener noreferrer">{address}</a><a href={maps} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div></section></main><Footer/></>
}
