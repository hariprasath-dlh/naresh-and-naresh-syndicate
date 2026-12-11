import { products } from "../../data/site";
import { notFound } from "next/navigation";
import { Nav } from "../../components/Nav";
const routes = Object.fromEntries([
  ...products.map((p) => [p.url, p.name]),
  ["/about-us", "About Us"],
  ["/our-service", "Our Service"],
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
  const name = routes["/" + (await params).path.join("/")];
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
