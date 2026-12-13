import products from "./products.json";
export { products };
export const categories = products.slice(0, 4);
export const descriptions = [
  "Industrial and domestic sewing machines for a range of garment production needs.",
  "Steam generators, vacuum ironing tables and garment finishing equipment.",
  "Practical cutting, checking and working tables for garment production spaces.",
  "Motors, stabilizers, air compressors and other garment production equipment.",
];
export const menus = [
  [
    "Lock Stitch Machine",
    "Overlock Machine",
    "Flatlock Machine",
    "Placket Machine",
    "Bartacking Machine",
    "Electronic Hole Machine",
    "Snap Attaching Machine",
    "Back Latch Sewing Machine",
    "Needle Detector",
    "Fusing Machine",
    "Thread Trimming Machine",
    "Stitch Machine",
    "Rib Cutting Machine",
    "Smocking Machine",
    "Cone Winding Machine",
  ],
  [
    "Vacuum Ironing Tables",
    "Stain Removing Equipment",
    "Steam Generator",
    "Oil Fired Boiler",
  ],
].map((names) => names.map((n) => products.find((p) => p.name === n)!));
export const maps =
  "https://www.google.com/maps/place/Naresh+%26+Naresh+Syndicate/@11.0966562,77.3561043,16.57z/data=!4m6!3m5!1s0x3ba907bff9529bc7:0x3132c453b9d354e9!8m2!3d11.0963995!4d77.3559181!16s%2Fg%2F11c6qbslfc?entry=ttu";
export const address =
  "No. 332, Durai Complex, Dharapuram Road, Near Usha Theatre, Tiruppur, Tamil Nadu – 641604, India.";
export const title =
  "Garment Machinery in Tiruppur | Naresh & Naresh Syndicate";
export const description =
  "Explore industrial sewing machines, ironing equipment, garment furniture, spare parts and technical services from Naresh & Naresh Syndicate, Tiruppur.";
