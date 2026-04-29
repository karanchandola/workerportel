const fs = require('fs');
const path = require('path');

const devDir = path.join(__dirname, '..', 'app', 'api', 'dev');

function removeDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir);
  for (const entry of entries) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) removeDir(full);
    else fs.unlinkSync(full);
  }
  fs.rmdirSync(dir);
}

try {
  console.log('Removing dev endpoints at', devDir);
  removeDir(devDir);
  console.log('Dev endpoints removed.');
  process.exit(0);
} catch (err) {
  console.error('Failed to remove dev endpoints:', err);
  process.exit(2);
}
