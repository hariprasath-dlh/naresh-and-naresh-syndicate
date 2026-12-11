import { homepageMedia } from "../data/media";
import { MachineryCarousel } from "../components/MachineryCarousel";
import { Nav } from "../components/Nav";
import {
  Photos,
  Video,
  Ribbon,
  Search,
  Email,
} from "../components/Interactive";
import { categories, menus, descriptions, address, maps } from "../data/site";
import { Reviews } from "../components/Reviews";
import { Heading } from "../components/Heading";
import { production } from "../data/environment";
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
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Naresh & Naresh Syndicate",
    url: "https://nareshandnaresh.com/",
    logo: "https://nareshandnaresh.com/images/logo.png",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "No: 332, Durai Complex, Dharapuram Road, near Usha Theatre",
      addressLocality: "Tiruppur",
      addressRegion: "Tamil Nadu",
      postalCode: "641604",
      addressCountry: "IN",
    },
    telephone: ["+919942915099", "+919842915090"],
    email: "mail@nareshsyndicate.com",
    hasMap: maps,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Nav />
      <main className="wrap" id="main">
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
        <section>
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
          <MachineryCarousel products={menus[0]} />
        </section>
        <section className="brands">
          <Heading
            line="Quality begins with the right brands."
            title="Our Brands."
          />
          <Ribbon label="Supplier brands">
            {["Strong H", "Tony", "Edge Genuine Spares", "Veehold"].map(
              (n, i) => (
                <img
                  className="supplier"
                  key={n}
                  src={"/images/client/" + (i + 1) + ".jpg"}
                  alt={n}
                  loading="lazy"
                />
              ),
            )}
          </Ribbon>
        </section>
        {((!production && !process.env.VERCEL_ENV) ||
          process.env.REVIEWS_APPROVED === "true") && <Reviews />}
      </main>
      <footer id="contact">
        <div className="wrap foot">
          <a className="footer-brand" href="/">
            <img src="/images/footer-emblem.png" alt="" />
            <img src="/images/footer-wordmark.png" alt="Naresh & Naresh Syndicate" />
          </a>
          <div>
            <h3>Machinery</h3>
            {[...menus[0].slice(0, 3), ...menus[1].slice(0, 3)].map((p) => (
              <a key={p.url} href={p.url}>
                {p.name} ↗
              </a>
            ))}
          </div>
          <div>
            <h3>Get in Touch</h3>
            <a href={maps}>{address}</a>
            <a href="tel:+919942915099">+91 99429 15099</a>
            <a href="tel:+919842915090">+91 98429 15090</a>
            <Email />
          </div>
          <small>© Naresh &amp; Naresh Syndicate</small>
        </div>
      </footer>
    </>
  );
}
