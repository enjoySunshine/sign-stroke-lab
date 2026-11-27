import fs from 'node:fs';
// run `npm run build` first; src uses extensionless imports
import { openSync } from '../dist/node/index.js';

// The shop sign line: 、侮侮 from the Noto Sans CJK JP subset.
// Each glyph is fetched by character, then drawn with the same path
// string the fetch returned, inside its target frame (advance 1000,
// top side bearing from vmtx).
const font = openSync(
  new URL(
    '../test/data/NotoSansCJK/NotoSansCJKjp-Regular-subset.otf',
    import.meta.url,
  ),
);

const EM_TOP = 880; // vertical origin (VORG.defaultVertOriginY)
const EM_BOTTOM = -120;
const chars = [0x3001, 0x4fae, 0xfa30]; // 、 侮 侮

const parts = [];
chars.forEach((cp, i) => {
  const glyph = font.glyphForCodePoint(cp);
  const d = glyph.path.toSVG(); // the fetched outline
  const { advanceWidth, topBearing } = glyph._getMetrics();
  const box = glyph.path.bbox;
  const x = i * 1000;

  console.log(
    `U+${cp.toString(16)} gid=${glyph.id} advance=${advanceWidth} tsb=${topBearing} path(${d.length})=${d}`,
  );

  // target frame: advance wide, em tall
  parts.push(
    `<rect x="${x}" y="${-EM_TOP}" width="${advanceWidth}" height="${EM_TOP - EM_BOTTOM}" fill="none" stroke="#bbb"/>`,
  );
  // baseline
  parts.push(
    `<line x1="${x}" y1="0" x2="${x + advanceWidth}" y2="0" stroke="#ddd"/>`,
  );
  // top side bearing guide: the glyph top sits topBearing below the em top
  parts.push(
    `<line x1="${x}" y1="${topBearing - EM_TOP}" x2="${x + advanceWidth}" y2="${topBearing - EM_TOP}" stroke="#e8a0a0" stroke-dasharray="12 8"/>`,
  );
  // the glyph's own bounding box
  parts.push(
    `<rect x="${x + box.minX}" y="${-box.maxY}" width="${box.maxX - box.minX}" height="${box.maxY - box.minY}" fill="none" stroke="#7ab"/>`,
  );
  // the glyph itself — the same path string that was fetched
  parts.push(
    `<path d="${d}" transform="translate(${x}, 0) scale(1,-1)" fill="#222"/>`,
  );
});

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-EM_TOP} ${chars.length * 1000} ${EM_TOP - EM_BOTTOM}" width="960">
${parts.join('\n')}
</svg>
`;
fs.writeFileSync(new URL('./out.svg', import.meta.url), svg);
console.log('wrote preview/out.svg');
