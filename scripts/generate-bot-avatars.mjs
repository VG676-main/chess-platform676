import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const characters = [
  ["oliver", "#e8efe4", "#3d5a3a", "#e7c2a0"],
  ["leo", "#e9f3ea", "#1f6a52", "#e8c4a2"],
  ["victor", "#e7f0ea", "#164c3b", "#ecc8a4"],
  ["daniel", "#e8edf5", "#2c456c", "#eac6a4"],
  ["marcus", "#e6eef4", "#1f4d68", "#ebc4a2"],
  ["elena", "#f3ece4", "#5c4636", "#f0ccab"],
  ["sebastian", "#e8f0ec", "#1c4a3c", "#e9c6a5"],
  ["vladimir", "#e8edf0", "#2a3f4c", "#e7c4a3"],
  ["legend", "#f4efe2", "#1f6a52", "#f0d0aa"],
  ["bobby-the-legend", "#f4efe2", "#1f6a52", "#f0d0aa"],
  ["mirror", "#e7eef6", "#24557a", "#f0d0aa"],
];

function avatar(id, bg, ink, skin) {
  const tilt = id.length % 2 === 0 ? -8 : 8;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" role="img">
  <rect width="128" height="128" rx="64" fill="${bg}"/>
  <circle cx="64" cy="52" r="26" fill="${skin}"/>
  <path d="M28 118c6-28 22-40 36-40s30 12 36 40" fill="${ink}"/>
  <circle cx="54" cy="50" r="3.2" fill="${ink}"/>
  <circle cx="74" cy="50" r="3.2" fill="${ink}"/>
  <path d="M56 64c5 5 11 5 16 0" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M40 40c8-16 40-16 48 0" fill="${ink}" transform="rotate(${tilt} 64 40)"/>
</svg>
`;
}

const directory = path.join(process.cwd(), "public", "bots");
await mkdir(directory, { recursive: true });
for (const [id, bg, ink, skin] of characters) {
  await writeFile(path.join(directory, `${id}.svg`), avatar(id, bg, ink, skin));
}
console.log(`Wrote ${characters.length} avatars`);
