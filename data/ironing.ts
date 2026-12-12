import catalogue from "./ironing.json";
export const ironingPath="/ironing-equipment";
export const equipment=catalogue.items;
export const productPath=(slug:string)=>ironingPath+"/"+slug;
export function ironingMetadata({title,description}:typeof catalogue.meta,path:string,image:string){
 return {title,description,alternates:{canonical:path},openGraph:{title,description,url:path,type:"website",locale:"en_IN",images:[image]}};
}
export const catalogueMetadata=ironingMetadata(catalogue.meta,ironingPath,equipment[0].image);
