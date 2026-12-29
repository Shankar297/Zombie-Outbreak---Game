const fs = require('fs');
const path = require('path');

const root = process.cwd();
const assetsDir = path.join(root, 'assets');
const resourcesDir = path.join(root, 'resources');

if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

let sourceImage = null;
const candidates = [
  path.join(resourcesDir, 'icon.png'),
  path.join(resourcesDir, 'icon.jpeg'),
  path.join(resourcesDir, 'icon.jpg'),
  path.join(resourcesDir, 'old', 'icon.png'),
  path.join(resourcesDir, 'old', 'icon.jpeg'),
];

for (const cand of candidates) {
  if (fs.existsSync(cand)) {
    sourceImage = cand;
    break;
  }
}

if (sourceImage) {
  console.log('[sync-icons] Found source image:', sourceImage);
  fs.copyFileSync(sourceImage, path.join(assetsDir, 'icon-only.png'));
  fs.copyFileSync(sourceImage, path.join(assetsDir, 'icon-foreground.png'));
  fs.copyFileSync(sourceImage, path.join(assetsDir, 'icon-background.png'));
  console.log('[sync-icons] Synced to assets/icon-only.png, assets/icon-foreground.png, assets/icon-background.png');
} else {
  console.error('[sync-icons] ERROR: No icon image found in resources/ directory!');
}
