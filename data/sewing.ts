import records from "./sewing.json";
import {origin} from "./environment";
export const machines=records;
export type Machine=(typeof machines)[number];
export const showroom="/sewing-machines";
export const familySlug="lock-stitch-machine";
export const familyName="Lockstitch Machines";
export const family=machines.filter(m=>m.family===familyName);
export const machineUrl=(slug:string)=>showroom+"/"+slug;
export const machineLinks=machines.map(m=>({name:m.name,image:m.image,url:machineUrl(m.slug)}));
export function metadataFor(name:string,description:string,path:string,image:string){
 const title=name+" in Tiruppur | Naresh & Naresh Syndicate";
 return {title,description,alternates:{canonical:path},openGraph:{title,description,url:path,type:"website",locale:"en_IN",images:[image]}};
}
export function breadcrumbs(links:[string,string][]){
 return {"@type":"BreadcrumbList",itemListElement:[["Home","/"],...links].map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:new URL(path,origin).href}))};
}
export function collection(name:string,path:string,items:Machine[]){
 return {"@type":"CollectionPage",name,url:new URL(path,origin).href,mainEntity:{"@type":"ItemList",itemListElement:items.map((m,i)=>({"@type":"ListItem",position:i+1,name:m.name,url:new URL(machineUrl(m.slug),origin).href}))}};
}
