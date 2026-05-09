const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  'src/index.css',
  'src/components/layout/Sidebar.tsx',
  'src/components/layout/MainLayout.tsx',
  'src/components/ui/index.tsx',
  'src/pages/Dashboard.tsx',
  'src/pages/Chatbot.tsx',
  'src/pages/Roadmap.tsx',
  'src/pages/Admin.tsx'
];

filesToUpdate.forEach(file => {
  const filePath = path.join(__dirname, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // For index.css, just change the selection background
  if (file === 'src/index.css') {
    content = content.replace('var(--color-neon-green)', 'var(--color-neon-red)');
  } else {
    // Replace theme="green" to theme="red" or hoverGlow="green"
    content = content.replace(/neon-green/g, 'neon-red');
    content = content.replace(/hoverGlow="green"/g, 'hoverGlow="red"');
    content = content.replace(/theme \?\= 'green'/g, "theme = 'red'");
    content = content.replace(/theme \=\= 'green'/g, "theme == 'red'");
    content = content.replace(/isGreen/g, "isRed");
    // Change hex codes in Admin.tsx
    content = content.replace(/#39FF14/gi, '#FF1439');
    content = content.replace(/#22C55E/gi, '#C52239');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${file}`);
});
