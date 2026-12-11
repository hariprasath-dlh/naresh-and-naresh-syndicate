import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource-variable/manrope";
import "./style.css";
import { ContactEvents } from "../components/ContactEvents";
import { title, description } from "../data/site";
import { origin, production } from "../data/environment";
export const metadata = {
  metadataBase: new URL(origin),
  title,
  description,
  robots: { index: production, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_IN",
    url: "/",
    images: ["/images/logo.png"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <ContactEvents />
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
