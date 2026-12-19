import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const mark = readFileSync(new URL("../public/brand/mark-s.svg", import.meta.url));
const markMaskable = readFileSync(new URL("../public/brand/mark-s-maskable.svg", import.meta.url));
const wordmark = readFileSync(new URL("../public/brand/wordmark.svg", import.meta.url));
const taglineSvg = readFileSync(new URL("../public/brand/og-tagline.svg", import.meta.url));

async function raster(svg, size) {
  return sharp(svg, { density: 300 }).resize(size, size).png().toBuffer();
}

const wordmarkPng = await sharp(wordmark, { density: 300 }).resize({ height: 120 }).png().toBuffer();
const wordmarkMeta = await sharp(wordmarkPng).metadata();
const wordmarkLeft = Math.round((1200 - (wordmarkMeta.width ?? 480)) / 2);

const frame = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#120F0D"/>
</svg>`);

const taglinePng = await sharp(taglineSvg, { density: 300 }).resize({ height: 56 }).png().toBuffer();
const taglineMeta = await sharp(taglinePng).metadata();
const taglineLeft = Math.round((1200 - (taglineMeta.width ?? 480)) / 2);

await sharp(frame)
  .composite([
    { input: wordmarkPng, left: wordmarkLeft, top: 210 },
    { input: taglinePng, left: taglineLeft, top: 360 },
  ])
  .png()
  .toFile("public/og-image.png");

await sharp(await raster(mark, 180)).toFile("public/apple-touch-icon.png");
await sharp(await raster(mark, 192)).toFile("public/icons/icon-192.png");
await sharp(await raster(mark, 512)).toFile("public/icons/icon-512.png");
await sharp(await raster(markMaskable, 512)).toFile("public/icons/icon-512-maskable.png");
const png32 = await raster(mark, 32);
const png16 = await raster(mark, 16);
await sharp(png32).toFile("public/favicon-32.png");
await sharp(png16).toFile("public/favicon-16.png");

function ico(images) {
  const count = images.length;
  let offset = 6 + count * 16;
  const entries = [];
  for (const image of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += image.png.length;
  }
  const head = Buffer.alloc(6);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(count, 4);
  return Buffer.concat([head, ...entries, ...images.map((image) => image.png)]);
}

writeFileSync(
  "public/favicon.ico",
  ico([
    { size: 16, png: png16 },
    { size: 32, png: png32 },
  ]),
);

console.log("brand images written");
