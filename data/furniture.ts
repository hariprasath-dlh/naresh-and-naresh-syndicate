import items from "./furniture.json";
export const furniture=items;
export function bookingFromQuery(value:string|string[]|undefined){
 const ids=new Set((typeof value==="string"?value:"").split(","));
 const names=items.filter(item=>ids.has(item.id)).map(item=>item.name);
 const subject="Furniture Booking Enquiry – "+(names.length===1?names[0]:"Multiple Furniture Items");
 const lines=names.map((name,i)=>`${i+1}. ${name} — Quantity: [Type your count]`);
 const message=["Dear Naresh & Naresh Syndicate Team,","I would like to enquire about the following furniture for our garment production facility:",lines.join("\n"),"Please share the available configurations, pricing and delivery details.","Thank you."].join("\n\n");
 return names.length?{names,subject,message}:null;
}
