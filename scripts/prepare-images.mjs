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

for (const scene of ["pixel-sub", "real-sub"]) {
  for (const width of [512, 896]) {
    await sharp("public/coast/" + scene + ".webp")
      .resize({ width })
      .webp({ quality: 81, effort: 5, smartSubsample: true })
      .toFile(out + "/" + scene + "-" + width + ".webp");
  }
}

for (const scene of ["reef", "hybridreef", "pixel-beacon", "real-beacon", "pixel-room", "real-studio", "pixel-radio", "real-radio"]) {
  await sharp("public/coast/" + scene + ".webp")
    .resize({ width: 960 })
    .webp({ quality: 80, effort: 5, smartSubsample: true })
    .toFile(out + "/" + scene + "-960.webp");
}

// Article headers use the same scene as the larger journal index.
for (const mode of ["pixel", "real"]) {
  for (const width of [720, 960]) {
    await sharp("public/coast/" + mode + "-journal.webp")
      .resize({ width })
      .webp({ quality: 80, effort: 5, smartSubsample: true })
      .toFile(out + "/" + mode + "-journal-" + width + ".webp");
  }
}

// The directory shows the whole 3 × 2 sheet. A scenario needs only one island.
for (const mode of ["pixel", "hybrid"]) {
  const sheet = sharp("public/harbor/" + mode + "-isles-840.webp");
  const cell = 280;
  for (let i = 0; i < 6; i++) {
    await sheet.clone()
      .extract({ left: i % 3 * cell, top: Math.floor(i / 3) * cell, width: cell, height: cell })
      .resize(168, 168)
      .webp({ quality: 79, effort: 5 })
      .toFile(out + "/" + mode + "-island-" + i + ".webp");
  }
}

for (const scene of ["pixel-palm", "real-palm"]) {
  for (const width of [768, 1088, 1440]) {
    await sharp("public/coast/" + scene + ".webp")
      .resize({ width })
      .webp({ quality: width === 1440 ? 85 : 78, effort: 5, smartSubsample: true })
      .toFile(out + "/" + scene + "-" + width + ".webp");
  }
}
