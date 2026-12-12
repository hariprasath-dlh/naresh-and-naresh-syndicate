import {notFound} from "next/navigation";
import {machines,familySlug,familyName,family,showroom,machineUrl,metadataFor,breadcrumbs,collection} from "../../../data/sewing";
import {CatalogueBack,Gallery,ProductEnquiry} from "../Gallery";
import {origin} from "../../../data/environment";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return [familySlug,...machines.map(m=>m.slug)].map(slug=>({slug}))}
export async function generateMetadata({params}:Props){
 const {slug}=await params;
 if(slug===familySlug)return metadataFor(familyName,"Explore five Lockstitch family machines for straight stitching and specialised seams in Tiruppur.",machineUrl(slug),family[0].image);
 const m=machines.find(p=>p.slug===slug);if(!m)notFound();
 return metadataFor(m.name,m.lead+" "+m.overview,machineUrl(slug),m.image);
}
export default async function Detail({params}:Props){
 const {slug}=await params;
 const group=slug===familySlug;
 const m=group?family[0]:machines.find(p=>p.slug===slug);if(!m)notFound();
 const trail:[string,string][]=[["Sewing Machines",showroom]];
 if(!group&&m.family===familyName)trail.push([familyName,machineUrl(familySlug)]);
 trail.push([group?familyName:m.name,machineUrl(slug)]);
 const entity=group?collection(familyName,machineUrl(slug),family):{"@type":"Product",name:m.name,description:m.overview,image:new URL(m.image,origin).href,url:new URL(machineUrl(slug),origin).href,brand:{"@type":"Brand",name:"FDM"},model:m.models,category:m.family,additionalProperty:m.specs.map(([name,value])=>({"@type":"PropertyValue",name,value}))};
 return <main id="main" className={"wrap showroom "+(group?"":"product-view")}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@graph":[breadcrumbs(trail),entity]})}}/>
 <CatalogueBack/>{group?<><h1>{familyName}</h1><p>Straight stitching and specialised seams</p><Gallery items={family}/></>:<>
 <img className="detail-photo" src={m.image} width={m.width} height={m.height} alt={m.name}/>
 <h1>{m.name}</h1><p className="product-lead">{m.lead}</p><p>{m.overview}</p>
 <section><h2>Key Features</h2><ul>{m.features.map(f=><li key={f}>{f}</li>)}</ul></section>
 <section><h2>Technical Specifications</h2><table><thead><tr><th>Parameter</th><th>Original catalogue detail</th></tr></thead><tbody>{m.specs.map(([key,value])=><tr key={key}><th scope="row">{key}</th><td>{value}</td></tr>)}</tbody></table></section>
 <section><h2>Applications / Use Cases</h2><ul>{m.applications.map(a=><li key={a}>{a}</li>)}</ul></section>
 <ProductEnquiry machine={m}/></>}</main>
}
