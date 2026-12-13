import {Nav} from "../../components/Nav";
import {Footer} from "../../components/Footer";
import {bookingFromQuery} from "../../data/furniture";
import machinery from "../../data/other-machinery.json";
import {equipment} from "../../data/ironing";
import {machines} from "../../data/sewing";
import {EnquiryForm} from "./EnquiryForm";
import services from "../our-service/offerings.json";
import "./contact.css";
export const metadata={title:"Contact | Naresh & Naresh Syndicate",robots:{index:false},alternates:{canonical:"/contact"}};
export default async function Contact({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const params=await searchParams;
 const machine=machinery.find(item=>item.id===params.machinery);
 const machineEnquiry=machine?{subject:"Product Enquiry – "+machine.name,message:"I would like to enquire about the "+machine.name+". Please share available models, technical specifications, pricing and service support details."}:null;
 const booking=bookingFromQuery(params.furniture);
 const product=machines.find(p=>p.slug===params.product);
 const iron=equipment.find(p=>p.slug===params.equipment);
 const model=product?.models.find(m=>m===params.model) || (product?.models.length===1?product.models[0]:"");
 const service=services.find(s=>s.id===params.service)?.name;
 const subject=product?["Product Enquiry –","FDM",model,product.name.replace(/^FDM /,"")].filter(Boolean).join(" "):service?service+" enquiry":"Machinery enquiry";
 const message=product?"I would like to enquire about the "+product.name+(model?" / "+model:"")+". Please provide further product information and technical support details.":service?"I would like to enquire about "+service+".":"";
 return <><Nav/><main className="wrap contact-enquiry" id="main"><h1>Contact</h1><h2>Send an enquiry</h2><EnquiryForm furnitureNames={booking?.names} key={machine?.id||booking?.names.join(",")||iron?.slug||product?.slug||service||"general"} animatePrefill={Boolean(iron||booking||machine)} initialSubject={machineEnquiry?.subject||booking?.subject||iron?.subject||subject} initialMessage={machineEnquiry?.message||booking?.message||iron?.message||message} product={machine?.id||(booking?"furniture":iron?.slug||product?.slug||"")} model={model} canSend={Boolean(process.env.RESEND_API_KEY&&process.env.ENQUIRY_FROM_EMAIL)}/></main><Footer/></>
}
