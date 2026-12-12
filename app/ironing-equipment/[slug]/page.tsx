import {notFound,permanentRedirect} from "next/navigation";
import {equipment,ironingPath,productPath,ironingMetadata} from "../../../data/ironing";
import {breadcrumbs} from "../../../data/sewing";
import {origin} from "../../../data/environment";
import {EnquireLink} from "../EquipmentGallery";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return [...equipment.map(p=>({slug:p.slug})),{slug:"vacuum-ironing-tables"}]}
export const dynamicParams=false;
function lookup(slug:string){
 if(slug==="vacuum-ironing-tables")permanentRedirect(productPath("vacuum-ironing-table"));
 const product=equipment.find(item=>item.slug===slug);if(!product)notFound();return product;
}
export async function generateMetadata({params}:Props){const item=lookup((await params).slug);return ironingMetadata(item,productPath(item.slug),item.image)}
function Points({items}:{items:string[]}){return <ul>{items.map(text=>{const end=text.indexOf(":")+1;return <li key={text}><strong>{text.slice(0,end)}</strong>{text.slice(end)}</li>})}</ul>}
export default async function Detail({params}:Props){
 const item=lookup((await params).slug),path=productPath(item.slug);
 const graph={"@context":"https://schema.org","@graph":[breadcrumbs([["Ironing Equipment",ironingPath],[item.name,path]]),{"@type":"Product",name:item.name,url:origin+path,image:origin+item.image,description:item.overview,category:"Ironing Equipment",additionalProperty:item.specs.map(([name,value])=>({"@type":"PropertyValue",name,value}))}]};
 return <main className="wrap showroom product-view" id="main"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph)}}/>
 <a className="catalogue-back" href={ironingPath+"?equipment="+item.slug+"&return=1"}>← Back to Ironing Equipment</a>
 <img className="detail-photo" src={item.image} alt={item.name} width={item.width} height={item.height}/><h1>{item.name}</h1><p className="product-lead">{item.lead}</p><p>{item.overview}</p>
 <section><h2>Key Features</h2><Points items={item.features}/></section>
 <section><h2>Technical Specifications</h2><table><thead><tr><th>Parameter</th><th>Product information</th></tr></thead><tbody>{item.specs.map(([key,value])=><tr key={key}><th scope="row">{key}</th><td>{value}</td></tr>)}</tbody></table><p><strong>Model-specific details:</strong> {item.details}</p></section>
 <section><h2>Applications / Use Cases</h2><Points items={item.applications}/></section>
 <section><h2>Technical support</h2><p>{item.support}</p></section><EnquireLink slug={item.slug}/></main>
}
