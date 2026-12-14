import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const mark = readFileSync(new URL("../public/brand/logo-mark.svg", import.meta.url));

async function markPng(size) {
  return sharp(mark, { density: 300 }).resize(size, size).png().toBuffer();
}

const frame = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#140e0c"/>
  <circle cx="330" cy="315" r="210" fill="#1c1411"/>
  <text x="590" y="305" fill="#f6f1e7" font-family="DejaVu Sans, sans-serif" font-size="92" font-weight="700">Soul</text>
  <text x="838" y="305" fill="#f08a4b" font-family="DejaVu Sans, sans-serif" font-size="92" font-weight="700">Ride</text>
  <text x="592" y="372" fill="#c4b8a8" font-family="DejaVu Sans, sans-serif" font-size="32">Македонија</text>
</svg>`);

await sharp(frame)
  .composite([{ input: await markPng(340), left: 160, top: 145 }])
  .png()
  .toFile("public/og-image.png");

async function icon(size) {
  const pad = Math.round(size * 0.14);
  const art = size - pad * 2;
  const plate = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${Math.round(size * 0.18)}" fill="#140e0c"/>
</svg>`);
  return sharp(plate)
    .composite([{ input: await markPng(art), left: pad, top: pad }])
    .png()
    .toBuffer();
}

await sharp(await icon(180)).toFile("public/apple-touch-icon.png");
const png32 = await icon(32);
const png16 = await icon(16);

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

writeFileSync("public/favicon.ico", ico([
  { size: 16, png: png16 },
  { size: 32, png: png32 },
]));

console.log("brand images written");
