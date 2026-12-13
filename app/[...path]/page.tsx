import { products } from "../../data/site";
import machinery from "../../data/other-machinery.json";
import { furniture } from "../../data/furniture";
import { notFound, permanentRedirect } from "next/navigation";
import { Nav } from "../../components/Nav";
const routes = Object.fromEntries([
  ...products.map((p) => [p.url, p.name]),
  ["/about-us", "About Us"],
  ["/contact", "Contact"],
]);
type Props = { params: Promise<{ path: string[] }> };
export async function generateMetadata({ params }: Props) {
  const url = "/" + (await params).path.join("/");
  return {
    title: routes[url] + " | Naresh & Naresh Syndicate",
    robots: { index: false },
    alternates: { canonical: url },
  };
}
export default async function Destination({ params }: Props) {
  const segments=(await params).path;
  if(segments.length===2 && segments[0]==="other-machinery" && machinery.some(item=>item.id===segments[1])) permanentRedirect("/other-machinery#"+segments[1]);
  if(segments.length===2 && segments[0]==="furniture"){
    const item=furniture.find(item=>item.id===segments[1]);
    if(item)permanentRedirect("/furniture#"+item.id);
    if(segments[1]==="working-table")permanentRedirect("/furniture");
  }
  const name = routes["/" + segments.join("/")];
  if (!name) notFound();
  return (
    <>
      <Nav />
      <main id="main" className="wrap destination">
        <h1>{name}</h1>
        <p>This page is in development. For details, call our Tiruppur team.</p>
        <a className="btn" href="tel:+919942915099">
          Call +91 99429 15099
        </a>{" "}
        <a href="/">Return to homepage</a>
      </main>
    </>
  );
}
