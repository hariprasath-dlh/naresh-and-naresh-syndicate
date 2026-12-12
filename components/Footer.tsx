import { menus, maps, address } from "../data/site";
import { Email } from "./Interactive";
export function Footer(){return (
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
);}
