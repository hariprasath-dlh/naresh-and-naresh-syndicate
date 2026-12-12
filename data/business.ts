import { maps } from "./site";
export const business = {
    "@id": "https://nareshandnaresh.com/#business",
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
