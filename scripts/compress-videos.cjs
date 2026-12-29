const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const inputDir = path.join(__dirname, '../videos');
const outputDir = path.join(__dirname, '../public/cinema_videos');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const files = fs.readdirSync(inputDir).filter(f => f.endsWith('.mp4'));

for (const file of files) {
  const inputPath = path.join(inputDir, file);
  // generate a simpler filename
  const safeName = file.replace(/[^a-zA-Z0-9]/g, '_').replace(/_mp4$/, '.mp4');
  const outputPath = path.join(outputDir, safeName);
  
  if (!fs.existsSync(outputPath)) {
    console.log(`Compressing ${file}...`);
    // Scale to width 480 (height proportional), lower bitrate to 400k
    // Using fast preset so it doesn't take forever
    const cmd = `ffmpeg -v error -y -i "${inputPath}" -vf "scale=480:-2" -c:v libx264 -preset veryfast -b:v 400k -c:a aac -b:a 64k "${outputPath}"`;
    try {
      execSync(cmd);
      console.log(`Success: ${outputPath}`);
    } catch (e) {
      console.error(`Error compressing ${file}`);
    }
  } else {
    console.log(`Skipping ${file}, already exists`);
  }
}

console.log('All videos compressed!');
