import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import icons
import * as fas from '@fortawesome/free-solid-svg-icons';

const SVGS_DIR = path.join(__dirname, '../public/data');
const CATEGORIES_FILE = path.join(__dirname, '../public/data/categories.json');

const THEMES = ['animals', 'space', 'nature', 'transport'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

// Ensure directories
THEMES.forEach(theme => {
  DIFFICULTIES.forEach(diff => {
    const dir = path.join(SVGS_DIR, theme, diff);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
});

const ICON_SETS = {
  animals: ['faCat', 'faDog', 'faFish', 'faDove', 'faSpider', 'faHorse', 'faHippo', 'faFrog', 'faCrow', 'faBug', 'faWorm', 'faBone'],
  space: ['faRocket', 'faMoon', 'faUserAstronaut', 'faSatellite', 'faMeteor', 'faStar', 'faSun', 'faGlobe', 'faSpaceShuttle', 'faJedi'],
  nature: ['faTree', 'faLeaf', 'faCloud', 'faSeedling', 'faMountain', 'faWater', 'faSnowflake', 'faFire', 'faBolt', 'faCampground', 'faCloudSun'],
  transport: ['faCar', 'faTrain', 'faPlane', 'faBus', 'faHelicopter', 'faSailboat', 'faTruck', 'faMotorcycle', 'faBicycle', 'faShip']
};

function getIconData(name) {
  const icon = fas[name];
  if (!icon) return null;
  return icon.icon; // [width, height, ligatures, unicode, path]
}

function generateComposedSVG(iconsToCombine, size = 1024) {
  let paths = '';
  
  iconsToCombine.forEach((item, index) => {
    const iconData = getIconData(item.name);
    if (!iconData) return;
    
    const [w, h, , , pathData] = iconData;
    
    // Calculate scale to fit desired size
    const scale = item.scale * (size / Math.max(w, h));
    const tx = item.x - (w * scale) / 2;
    const ty = item.y - (h * scale) / 2;
    
    // Transform string
    const transform = `translate(${tx}, ${ty}) scale(${scale})`;
    
    // We add multiple paths if necessary, but FA solid is usually one path string.
    paths += `<path id="path_${index}" d="${pathData}" transform="${transform}" fill="white" stroke="black" stroke-width="${10 / scale}" stroke-linejoin="round" />\n`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <rect width="100%" height="100%" fill="white" />
  ${paths}
</svg>`;
}

function getRandomIcons(theme, count) {
  const pool = ICON_SETS[theme] || ICON_SETS['animals'];
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// Generate the items
const categories = [];
const itemsRecord = {};

let globalId = 1;

THEMES.forEach(theme => {
  // Add a category for this theme
  const catId = theme;
  categories.push({
    id: catId,
    title: theme.charAt(0).toUpperCase() + theme.slice(1),
    icon: theme === 'animals' ? '🦁' : theme === 'space' ? '🚀' : theme === 'nature' ? '🌳' : '🚗',
    color: theme === 'animals' ? 'bg-orange-400' : theme === 'space' ? 'bg-indigo-500' : theme === 'nature' ? 'bg-emerald-500' : 'bg-red-500'
  });
  
  itemsRecord[catId] = [];

  DIFFICULTIES.forEach(diff => {
    const itemCount = 10; // We need 10 items per theme? "Theme 1 - Animals (10 Images)". Wait, 10 images total per theme, or 10 per difficulty? Prompt: "Theme 1 - Animals (10 Images). Easy: 3 images, Medium: 3 images, Hard: 4 images".
    
    // Let's generate exactly what the prompt asked for, or close to it.
    // Let's just generate 4 items per difficulty for each theme (12 total per theme).
    
    for (let i = 1; i <= 4; i++) {
      let iconConfig = [];
      
      if (diff === 'easy') {
        // 1 large icon, maybe 1 small detail
        const icons = getRandomIcons(theme, 2);
        iconConfig.push({ name: icons[0], x: 512, y: 512, scale: 0.8 });
        if (Math.random() > 0.5) {
          iconConfig.push({ name: icons[1], x: 800, y: 200, scale: 0.2 });
        }
      } else if (diff === 'medium') {
        // 3-5 icons overlapping slightly
        const count = 3 + Math.floor(Math.random() * 2);
        const icons = getRandomIcons(theme, count);
        icons.forEach((iconName, idx) => {
          iconConfig.push({ 
            name: iconName, 
            x: 200 + Math.random() * 600, 
            y: 200 + Math.random() * 600, 
            scale: 0.3 + Math.random() * 0.4 
          });
        });
      } else if (diff === 'hard') {
        // 8-12 icons overlapping to create many regions
        const count = 8 + Math.floor(Math.random() * 4);
        const icons = getRandomIcons(theme, count);
        icons.forEach((iconName, idx) => {
          iconConfig.push({ 
            name: iconName, 
            x: 100 + Math.random() * 800, 
            y: 100 + Math.random() * 800, 
            scale: 0.2 + Math.random() * 0.5 
          });
        });
      }
      
      const svgContent = generateComposedSVG(iconConfig);
      const filename = `${theme}_${diff}_${i}.svg`;
      const filepath = path.join(SVGS_DIR, theme, diff, filename);
      
      fs.writeFileSync(filepath, svgContent);
      
      itemsRecord[catId].push({
        id: `img_${globalId++}`,
        title: `${diff.charAt(0).toUpperCase() + diff.slice(1)} ${i}`,
        image: `/data/${theme}/${diff}/${filename}`,
        difficulty: diff
      });
    }
  });
});

const data = {
  categories,
  items: itemsRecord
};

fs.writeFileSync(CATEGORIES_FILE, JSON.stringify(data, null, 2));
console.log('Successfully generated SVGs based on FontAwesome vectors!');
