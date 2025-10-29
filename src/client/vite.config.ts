import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, mkdirSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

// Plugin to copy assets from root assets/ to dist/client/assets/
const copyAssetsPlugin = () => ({
  name: 'copy-assets',
  writeBundle() {
    const assetsDir = join(process.cwd(), '../../assets');
    const distAssetsDir = join(process.cwd(), '../../dist/client/assets');
    
    if (existsSync(assetsDir)) {
      if (!existsSync(distAssetsDir)) {
        mkdirSync(distAssetsDir, { recursive: true });
      }
      
      const files = readdirSync(assetsDir);
      files.forEach(file => {
        const srcPath = join(assetsDir, file);
        const destPath = join(distAssetsDir, file);
        copyFileSync(srcPath, destPath);
        console.log(`Copied asset: ${file}`);
      });
    }
  }
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwind(), copyAssetsPlugin()],
  build: {
    outDir: '../../dist/client',
    sourcemap: true,
    rollupOptions: {
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].js',
        assetFileNames: '[name][extname]',
        sourcemapFileNames: '[name].js.map',
      },
    },
  },
});
