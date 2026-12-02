#!/usr/bin/env node
/**
 * Rasterise brand SVGs to PNG. Source of truth is the SVG; PNGs are build artefacts
 * committed so the app can reference stable icon files.
 *
 * Usage: node tools/brand-assets.mjs
 */
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const brand = join(root, 'brand');

const outputs = [
  { src: 'app-icon.svg', out: 'png/app-icon-512.png', width: 512 },
  { src: 'app-icon.svg', out: 'png/app-icon-192.png', width: 192 },
  { src: 'favicon.svg', out: 'png/favicon-32.png', width: 32 },
  { src: 'favicon.svg', out: 'png/favicon-16.png', width: 16 },
  { src: 'app-icon.svg', out: 'png/apple-touch-icon-180.png', width: 180 },
  { src: 'logo-horizontal.svg', out: 'png/logo-horizontal-1200.png', width: 1200 },
  { src: 'logo-horizontal-inverse.svg', out: 'png/logo-horizontal-inverse-1200.png', width: 1200 },
  { src: 'logo-symbol.svg', out: 'png/logo-symbol-512.png', width: 512 },
  { src: 'logo-symbol-inverse.svg', out: 'png/logo-symbol-inverse-512.png', width: 512 },
];

await mkdir(join(brand, 'png'), { recursive: true });
for (const { src, out, width } of outputs) {
  const input = await readFile(join(brand, src));
  await sharp(input, { density: 384 })
    .resize({ width })
    .png({ compressionLevel: 9 })
    .toFile(join(brand, out));
  process.stdout.write(`wrote brand/${out}\n`);
}
