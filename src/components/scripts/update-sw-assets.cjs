/**
 * Service Worker Font Assets Updater
 * This script updates the service worker to include font assets
 * by scanning the assets directory for font files and updating
 * the service worker's precache list.
 * It reads the service worker file, finds the `PRECACHE_ASSETS` array,
 * and appends the font files to it.
 * It also includes CSS and JS files from their respective directories.
 * This is useful for ensuring that all necessary assets are cached
 * for offline use and performance optimization.
 *
 * @module update-sw-fonts
 * This script is designed to be run in a Node.js environment
 * and should be executed as part of the build process
 * or manually when assets change.
 *
 * @param {string} assetsDir - The directory containing font assets.
 * @param {string} cssDir - The directory containing CSS files.
 * @param {string} jsDir - The directory containing JavaScript files.
 * @param {string} swPath - The path to the service worker file.
 * @param {Array<string>} fontExtensions - The file extensions for font files to include.
 * @param {Array<string>} cssExtensions - The file extensions for CSS files to include.
 * @param {Array<string>} jsExtensions - The file extensions for JavaScript files to include.
 * @returns {void}
 *
 * @author Moss Cluney
 * @since 11/6/2025
 *
 */
const fs = require('fs');
const path = require('path');

const swPath = path.join(__dirname, '../../../dist/service-worker.js');
const assetsDir = path.join(__dirname, '../../../dist/assets');
const srcAssetsDir = path.join(__dirname, '../../../dist/src/assets');

const fontExtensions = ['.woff', '.woff2', '.otf'];
const cssExtensions = ['.css'];
const jsExtensions = ['.js'];

function getFiles(dir, exts, prefix) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter(file => exts.includes(path.extname(file)))
        .map(file => `${prefix}/${file}`);
}

function updateServiceWorker(assetFiles) {
    let swContent = fs.readFileSync(swPath, 'utf8');
    const regex = /const PRECACHE_ASSETS = \[[\s\S]*?\];/m;
    const newAssets = assetFiles.map(f => `  '${f}'`).join(',\n');
    const newArray = `const PRECACHE_ASSETS = [\n${newAssets}\n];`;
    swContent = swContent.replace(regex, newArray);
    fs.writeFileSync(swPath, swContent, 'utf8');
}

const fontFiles = getFiles(assetsDir, fontExtensions, '/assets');
const cssFiles = getFiles(assetsDir, cssExtensions, '/assets');
const jsFiles = getFiles(assetsDir, jsExtensions, '/assets');

// Add static assets from /dist/src/assets and icons.json
const staticAssets = [
    '/src/assets/icons/icons.json',
    '/src/assets/damage-file-icon.svg',
    '/src/assets/logo.png',
    '/src/assets/overlayMap-Big.png',
    '/src/assets/shadow.png',
    '/src/assets/shadow.svg',
    '/src/assets/fallback.svg',
    '/favicon.ico',
    '/index.html'
];

const allAssets = [
    ...staticAssets,
    ...fontFiles,
    ...cssFiles,
    ...jsFiles
];

updateServiceWorker(allAssets);

console.log('Service worker assets updated:', allAssets);