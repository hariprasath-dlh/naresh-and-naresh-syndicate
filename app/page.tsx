import "./heritage.css";
import { homepageMedia } from "../data/media";
import { machineLinks } from "../data/sewing";
import { MachineryCarousel } from "../components/MachineryCarousel";
import { Nav } from "../components/Nav";
import {
  Photos,
  Video,
  Search,
} from "../components/Interactive";
import { categories, descriptions } from "../data/site";
import { ApprovedReviews } from "../components/ApprovedReviews";
import { Brands } from "../components/Brands";
import { Footer } from "../components/Footer";
import { Heading } from "../components/Heading";
import { business } from "../data/business";
export const metadata = { title: "Naresh & Naresh Syndicate" };

function More({ url }: { url: string }) {
  return (
    <a className="btn" href={url}>
      View More <span>↗</span>
    </a>
  );
}
export default function Home() {
  const { photos, video } = homepageMedia();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context":"https://schema.org", ...business}) }}
      />
      <Nav />
      <main className="wrap heritage-home" id="main">
        <section className={photos.length ? "intro" : "intro copy-only"}>
          <div>
            <p className="section-label">About Us</p>
            <p className="over">Built on experience. Driven by trust.</p>
            <h1>Your Garment Machinery Partner in Tiruppur.</h1>
            <p>
              Established in 1992, Naresh &amp; Naresh Syndicate supplies
              industrial and domestic sewing machines, ironing equipment,
              garment furniture and spare parts.
            </p>
            <p>
              With decades of industry experience, we help businesses find
              machinery and equipment that meet their production needs.
            </p>
            <More url="/about-us" />
          </div>
          {photos.length > 0 && <Photos images={photos} />}
        </section>
        <section className={"service " + (video ? "withvideo" : "")}>
          {video && <Video src={video} />}
          <div>
            <p className="section-label">Our Service</p>
            <Heading
              line="Beyond machines. Behind your productivity."
              title="Machine Spares & Technical Services."
            />
            <div>
              <p>
                Keep your garment machinery ready for everyday production with
                the right spare parts and technical support.
              </p>
              <p>
                From sewing machines to garment equipment, Naresh &amp; Naresh
                Syndicate provides sales and service support for your machinery
                needs.
              </p>
              <More url="/our-service" />
            </div>
          </div>
        </section>
        <section className="finder">
          <Heading
            line="Your next machine starts here."
            title="Find the Right Machinery."
          />
          <Search />
        </section>
        <section id="categories">
          <Heading
            line="The right equipment for every operation."
            title="Explore Our Categories."
          />
          <div className="cards">
            {categories.map((c, i) => (
              <a className="card" key={c.url} href={c.url}>
                <img src={c.image} alt={c.name} loading="lazy" />
                <h3>{c.name} ↗</h3>
                <p>{descriptions[i]}</p>
              </a>
            ))}
          </div>
        </section>
        <section>
          <Heading
            line="Discover machinery built for your needs."
            title="Explore Our Machinery."
          />
          <MachineryCarousel products={machineLinks} />
        </section>
        <Brands />
        <ApprovedReviews />
      </main>
      <Footer />
    </>
  );
}
