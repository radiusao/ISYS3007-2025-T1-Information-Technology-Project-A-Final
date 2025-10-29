/**
 * Icon manifest generator utility that scans the icons directory and creates a JSON manifest file.
 * This script automatically discovers all SVG icon files in the specified directory and generates
 * a structured manifest containing metadata for each icon including display labels and file paths.
 *
 * @author Moss mossy-isme
 * @lastUpdate 22/5/2025
 */

const fs = require('fs');
const path = require('path');

/**
 * The directory path where icon assets are located.
 *
 * @remarks
 * This variable resolves to the path of the icons directory in the project, relative to the current file's location.
 *
 * @see path.join
 */
const iconsDir = path.join(__dirname, '../../../public/src/assets/icons');

/**
 * The file path pointing to the manifest file for icons.
 *
 * @remarks
 * Combines the directory path for icons and the manifest file name (`icons.json`)
 * into a single file path.
 */
const manifestPath = path.join(iconsDir, 'icons.json');

// Read previous manifest version if it exists
let manifestVersion = 1;
if (fs.existsSync(manifestPath)) {
    try {
        const prevManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
        if (typeof prevManifest.manifestVersion === 'number') {
            manifestVersion = prevManifest.manifestVersion + 1;
        }
    } catch (e) {
        console.warn('Could not read previous manifest version, starting at 1.');
    }
}

fs.readdir(iconsDir, (err, files) => {
    if (err) throw err;
    const icons = files
        .filter((file) => file.endsWith('.svg'))
        .map((file) => ({
            value: path.parse(file).name,
            label: path.parse(file).name.charAt(0).toUpperCase() + path.parse(file).name.slice(1),
            url: `/src/assets/icons/${file}`,
        }));

    const manifest = {
        manifestVersion,
        generatedAt: new Date().toISOString(),
        icons,
    };

    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`icons.json manifest generated! Version: ${manifestVersion}`);
});