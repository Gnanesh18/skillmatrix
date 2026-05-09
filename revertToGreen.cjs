const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const grepResult = execSync('grep -rl "neon-red" src || true').toString().trim().split('\n').filter(Boolean);

grepResult.forEach(file => {
  if (file === 'src/index.css') return; // we will handle index.css manually
  const filePath = path.join(__dirname, file);
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace(/neon-red/g, 'neon-green');
  content = content.replace(/hoverGlow="red"/g, 'hoverGlow="green"');
  content = content.replace(/theme = 'red'/g, "theme = 'green'");
  content = content.replace(/theme == 'red'/g, "theme == 'green'");
  content = content.replace(/isRed/g, "isGreen");
  
  // also the hex colors from Admin.tsx
  content = content.replace(/#FF1439/gi, '#39FF14');
  content = content.replace(/#C52239/gi, '#22C55E');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Reverted ${file}`);
});
