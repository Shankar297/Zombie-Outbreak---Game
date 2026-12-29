// Scan all SVGs and check:
// 1. Do they have id attributes?
// 2. How many child elements do they have?
// 3. What fills do they use?
// 4. Are they parseable?

const fs = require('fs');
const path = require('path');

const BASE = 'C:/Users/Personal/Desktop/APPS/Color Playground/Color-Playground/images';

function scanFolder(dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      results.push(...scanFolder(full));
    } else if (e.name.endsWith('.svg') && !e.name.match(/\.(jpg|jpeg|png)\.svg$/i)) {
      try {
        const content = fs.readFileSync(full, 'utf8');
        const hasIds = /\sid="[^"]+"/i.test(content);
        const pathCount = (content.match(/<path/g) || []).length;
        const circleCount = (content.match(/<circle/g) || []).length;
        const groupCount = (content.match(/<g\b/g) || []).length;
        const hasViewBox = /viewBox=/i.test(content);
        const width = (content.match(/width="([^"]+)"/) || [])[1] || '?';
        const height = (content.match(/height="([^"]+)"/) || [])[1] || '?';
        const isRaster = content.includes('image/jpeg') || content.includes('image/png') || content.includes('base64');
        results.push({
          name: e.name,
          hasIds,
          pathCount,
          circleCount,
          groupCount,
          hasViewBox,
          width,
          height,
          isRaster,
          category: dir.replace(BASE, '').replace(/\\/g, '/'),
        });
      } catch(err) {
        results.push({ name: e.name, error: err.message });
      }
    }
  }
  return results;
}

const all = scanFolder(BASE);
console.log('\n=== SVG ANIMATION COMPATIBILITY REPORT ===\n');
console.log(`Total SVGs: ${all.length}`);

const withIds = all.filter(r => r.hasIds);
const raster = all.filter(r => r.isRaster);
const clean = all.filter(r => !r.isRaster && !r.error);

console.log(`With named IDs (best for animation): ${withIds.length}`);
console.log(`Raster/embedded image SVGs (animation limited): ${raster.length}`);
console.log(`Clean vector SVGs (default animation works): ${clean.length}`);

console.log('\n--- SVGs WITH named IDs (can have detailed animations) ---');
withIds.forEach(r => console.log(`  ✅ ${r.name} [${r.category}] paths:${r.pathCount} circles:${r.circleCount}`));

console.log('\n--- Raster image SVGs (only mainLayer animation) ---');
raster.forEach(r => console.log(`  ⚠️  ${r.name} [${r.category}]`));

console.log('\n--- All clean SVGs summary ---');
clean.sort((a,b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
clean.forEach(r => {
  const idMark = r.hasIds ? '🔖' : '  ';
  console.log(`  ${idMark} ${r.name.padEnd(45)} paths:${String(r.pathCount).padStart(3)}  circles:${String(r.circleCount).padStart(2)}  groups:${String(r.groupCount).padStart(2)}  [${r.category}]`);
});
