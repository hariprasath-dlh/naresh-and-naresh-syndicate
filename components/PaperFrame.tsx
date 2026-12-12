type Props = {filename:string; alt:string; width:number; height:number; priority?:boolean};
export function PaperFrame({filename,alt,width,height,priority}:Props) {
 return <figure className="paper-frame"><img src={"/images/"+filename} alt={alt} width={width} height={height} loading={priority?"eager":"lazy"}/></figure>;
}
