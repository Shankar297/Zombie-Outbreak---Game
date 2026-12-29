const fs = require('fs');
const path = require('path');

function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      scan(full);
    } else if (e.name.endsWith('.svg')) {
      const c = fs.readFileSync(full, 'utf8');
      const ids = c.match(/\sid="([^"]+)"/g);
      if (ids && ids.length > 0) {
        console.log(e.name, '->', ids.slice(0, 6).join(', '));
      }
    }
  }
}

scan('images');
