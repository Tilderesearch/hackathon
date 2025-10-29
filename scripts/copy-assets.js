#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const assetsDir = path.join(__dirname, '../assets');
const distAssetsDir = path.join(__dirname, '../dist/client/assets');

// Create dist/client/assets directory if it doesn't exist
if (!fs.existsSync(distAssetsDir)) {
  fs.mkdirSync(distAssetsDir, { recursive: true });
}

// Copy all files from assets/ to dist/client/assets/
if (fs.existsSync(assetsDir)) {
  const files = fs.readdirSync(assetsDir);
  
  files.forEach(file => {
    const srcPath = path.join(assetsDir, file);
    const destPath = path.join(distAssetsDir, file);
    
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied: ${file}`);
  });
  
  console.log(`✅ Copied ${files.length} assets to dist/client/assets/`);
} else {
  console.log('❌ Assets directory not found');
}
