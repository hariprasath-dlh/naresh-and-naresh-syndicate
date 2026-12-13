import { readdirSync } from "node:fs";
import { join } from "node:path";

export function homepageMedia() {
  const paths: string[] = [];
  function visit(folder: string) {
    for (const entry of readdirSync(join("public", folder), { withFileTypes: true })) {
      const path = folder ? folder + "/" + entry.name : entry.name;
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) paths.push("/" + path);
    }
  }
  visit("");
  const name = (path: string) => path.slice(path.lastIndexOf("/") + 1);
  const photos = paths.filter(path => /^\/images\/about-slide-0[1-8]\.png$/.test(path)).sort();
  return { photos, video: paths.find(path => name(path).toLowerCase() === "service-animation.mp4") };
}
