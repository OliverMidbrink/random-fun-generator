const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const size = 128;
const radius = 44; // from center to edge point (circle through y=20)
const centerX = size / 2;
const centerY = size / 2;

const png = new PNG({ width: size, height: size });

function setPixel(x, y, r, g, b, a) {
  const idx = (size * y + x) << 2;
  png.data[idx] = r;
  png.data[idx + 1] = g;
  png.data[idx + 2] = b;
  png.data[idx + 3] = a;
}

for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    // dark background #1e1e1e
    setPixel(x, y, 0x1e, 0x1e, 0x1e, 255);
  }
}

for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - centerX;
    const dy = y + 0.5 - centerY;
    if (dx * dx + dy * dy <= radius * radius) {
      setPixel(x, y, 255, 255, 255, 255);
    }
  }
}

const outDir = path.join(__dirname, '..', 'media');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'dark-circle-128.png');
png.pack().pipe(fs.createWriteStream(outPath)).on('finish', () => {
  console.log('Wrote', outPath);
});


