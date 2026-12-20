import sharp from "sharp";
import { mkdir } from "node:fs/promises";

// Generate responsive derivatives from the original artwork, also used in social previews.
const out = "public/responsive";
await mkdir(out, { recursive: true });

await sharp("public/lazysoft-logo.webp")
  .resize(144, 144)
  .webp({ quality: 86, effort: 5 })
  .toFile(out + "/logo.webp");

await sharp("public/coast/mark.webp")
  .resize(64, 64)
  .webp({ quality: 87, effort: 5 })
  .toFile(out + "/mark.webp");

for (const scene of ["reef", "hybridreef", "pixel-beacon", "real-beacon"]) {
  await sharp("public/coast/" + scene + ".webp")
    .resize({ width: 960 })
    .webp({ quality: 80, effort: 5, smartSubsample: true })
    .toFile(out + "/" + scene + "-960.webp");
}

for (const scene of ["pixel-palm", "real-palm"]) {
  for (const width of [768, 1088, 1440]) {
    await sharp("public/coast/" + scene + ".webp")
      .resize({ width })
      .webp({ quality: width === 1440 ? 85 : 78, effort: 5, smartSubsample: true })
      .toFile(out + "/" + scene + "-" + width + ".webp");
  }
}
