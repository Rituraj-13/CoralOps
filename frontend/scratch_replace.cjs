const fs = require('fs');
const path = require('path');

const map = {
  '#0A0A0F': '#191919',
  '#13131A': '#212121',
  '#1C1C27': '#2A2A2A',
  '#2A2A3D': '#3A3A3A',
  '#4A4AFF': '#E5E5E5',
  '#22C55E': '#73A981',
  '#F59E0B': '#C69B60',
  '#EF4444': '#C66060',
  '#E2E2F0': '#F0F0F0',
  '#8B8BA0': '#9E9E9E',
  '#4a4aff': '#e5e5e5', // lowercase variations
  '#22c55e': '#73a981',
  '#ef4444': '#c66060',
  '#f59e0b': '#c69b60'
};

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      for (const [oldHex, newHex] of Object.entries(map)) {
        // match case-insensitively or exactly? we added lowercase variations.
        const regex = new RegExp(oldHex, 'gi');
        if (regex.test(content)) {
          content = content.replace(regex, newHex);
          changed = true;
        }
      }
      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDir(path.join(__dirname, 'src'));
