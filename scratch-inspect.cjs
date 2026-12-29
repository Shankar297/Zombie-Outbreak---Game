const fs = require('fs');

const svg = fs.readFileSync('C:/Users/Personal/Desktop/APPS/Color Playground/Color-Playground/images/Animals/Medium/Doggy.svg', 'utf8');

// Extract all path elements with their index, fill, and transform
const pathRegex = /<path\s[^>]*?>/g;
const fillRegex = /fill="([^"]+)"/;
const transformRegex = /transform="translate\(([^)]+)\)"/;
const dRegex = /d="([^"]{0,80})/; // just first 80 chars of path data

let idx = 0;
let match;

console.log('idx | fill      | transform               | path-d (first 60 chars)');
console.log('----+-----------+-------------------------+-----------------------------------');

while ((match = pathRegex.exec(svg)) !== null) {
  const el = match[0];
  const fill = (fillRegex.exec(el) || [])[1] || 'none';
  const transform = (transformRegex.exec(el) || [])[1] || '0,0';
  const d = ((dRegex.exec(el) || [])[1] || '').substring(0, 55).replace(/\s+/g, ' ');
  
  // Highlight small near-black elements (potential eyes/nose)
  const isNearBlack = fill.match(/#0[0-9a-f]{5}/i) || fill.toLowerCase() === 'black';
  const isSmall = d.length < 40;
  const flag = (isNearBlack || isSmall) ? ' <<<' : '';
  
  console.log(`${String(idx).padStart(3)} | ${fill.padEnd(9)} | translate(${transform.padEnd(20)}) | ${d}${flag}`);
  idx++;
}
