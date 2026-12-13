import { menus } from "../data/site";
import {BranchDetails} from "./BranchDetails";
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
          <BranchDetails/>
          <div>
            <h3>Get in Touch</h3>
            <Email />
          </div>
          <small>© Naresh &amp; Naresh Syndicate</small>
        </div>
      </footer>
);}
