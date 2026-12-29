const fs = require('fs');
const path = require('path');

const SVGS_DIR = path.join(__dirname, '../public/data/svgs');
const CATEGORIES_FILE = path.join(__dirname, '../public/data/categories.json');

if (!fs.existsSync(SVGS_DIR)) {
  fs.mkdirSync(SVGS_DIR, { recursive: true });
}

// Helper to generate a polygon path
function createPolygonPath(cx, cy, radius, sides, angleOffset = 0) {
  let d = '';
  for (let i = 0; i < sides; i++) {
    const angle = angleOffset + (i * 2 * Math.PI) / sides;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) d += `M ${x.toFixed(2)} ${y.toFixed(2)} `;
    else d += `L ${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  d += 'Z';
  return `<path d="${d}" stroke="black" stroke-width="0.5" fill="none" />`;
}

// Helper to generate a circle path
function createCirclePath(cx, cy, r) {
  // Using two arcs to make a perfect circle path
  return `<path d="M ${(cx - r).toFixed(2)}, ${cy.toFixed(2)} a ${r.toFixed(2)},${r.toFixed(2)} 0 1,0 ${(r * 2).toFixed(2)},0 a ${r.toFixed(2)},${r.toFixed(2)} 0 1,0 -${(r * 2).toFixed(2)},0" stroke="black" stroke-width="0.5" fill="none" />`;
}

// Generate an SVG based on difficulty level (1-10)
function generateSVG(level, index) {
  const complexity = level * 2 + index;
  let elements = [];
  
  if (level <= 2) {
    // Easy: A few scattered shapes
    for(let i=0; i<complexity + 2; i++) {
      const cx = 20 + Math.random() * 60;
      const cy = 20 + Math.random() * 60;
      const r = 10 + Math.random() * 15;
      if (Math.random() > 0.5) {
        elements.push(createCirclePath(cx, cy, r));
      } else {
        elements.push(createPolygonPath(cx, cy, r, Math.floor(3 + Math.random()*4)));
      }
    }
  } else if (level <= 5) {
    // Medium: Concentric / mandala-like simple
    const center = 50;
    const layers = Math.floor(level * 1.5);
    for(let l=1; l<=layers; l++) {
      const r = 10 * l;
      elements.push(createCirclePath(center, center, r));
      const sides = 3 + l;
      elements.push(createPolygonPath(center, center, r, sides, l*0.5));
    }
  } else if (level <= 8) {
    // Hard: Intricate mandalas
    const center = 50;
    const layers = level * 2;
    for(let l=1; l<=layers; l++) {
      const r = 40 * (l/layers);
      elements.push(createCirclePath(center, center, r));
      const petals = 6 + l * 2;
      for(let p=0; p<petals; p++) {
        const angle = (p * 2 * Math.PI) / petals;
        const rPetal = r * 0.3;
        const cx = center + r * Math.cos(angle);
        const cy = center + r * Math.sin(angle);
        elements.push(createCirclePath(cx, cy, rPetal));
      }
    }
  } else {
    // Very Hard (9-10): Dense geometry
    const center = 50;
    const layers = level * 2;
    for(let l=1; l<=layers; l++) {
      const r = 45 * (l/layers);
      elements.push(createCirclePath(center, center, r));
      
      const nodes = 12;
      for(let n=0; n<nodes; n++) {
        const angle = (n * 2 * Math.PI) / nodes;
        const cx = center + r * Math.cos(angle);
        const cy = center + r * Math.sin(angle);
        elements.push(createPolygonPath(cx, cy, r*0.2, 3 + (l%3), angle));
        elements.push(createCirclePath(cx, cy, r*0.1));
      }
    }
  }

  // Add ids to elements
  const finalElements = elements.map((el, i) => el.replace('<path', `<path id="path_${i}"`));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  ${finalElements.join('\n  ')}
</svg>`;
}

const categories = [];
const ICONS = ['⭐', '🌟', '✨', '💫', '☄️', '🔮', '🧿', '🧬', '🌌', '👑'];
const COLORS = ['bg-emerald-400', 'bg-teal-400', 'bg-cyan-400', 'bg-sky-400', 'bg-blue-400', 'bg-indigo-400', 'bg-violet-400', 'bg-purple-400', 'bg-fuchsia-400', 'bg-pink-400'];

const itemsRecord = {};

for (let level = 1; level <= 10; level++) {
  const categoryId = `level_${level}`;
  
  categories.push({
    id: categoryId,
    title: `Level ${level}`,
    icon: ICONS[level - 1],
    color: COLORS[level - 1],
    difficulty: level
  });

  itemsRecord[categoryId] = [];

  for (let i = 1; i <= 5; i++) {
    const svgContent = generateSVG(level, i);
    const fileName = `${categoryId}_pattern_${i}.svg`;
    fs.writeFileSync(path.join(SVGS_DIR, fileName), svgContent);
    
    itemsRecord[categoryId].push({
      id: `pattern_${i}`,
      title: `Pattern ${i}`,
      image: `/data/svgs/${fileName}`
    });
  }
}

const data = {
  categories,
  items: itemsRecord
};

fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(data, null, 2));
console.log('Successfully generated 50 SVG coloring pages and categories.json!');
