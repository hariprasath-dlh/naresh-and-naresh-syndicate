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
  const photos = paths.filter(path => /^about[-_ ]slide[-_ ]?\d+\.(webp|avif|png|jpe?g|gif)$/i.test(name(path)))
    .sort((a,b) => name(a).localeCompare(name(b), "en", { numeric: true }));
  return { photos, video: paths.find(path => name(path).toLowerCase() === "service-animation.mp4") };
}
