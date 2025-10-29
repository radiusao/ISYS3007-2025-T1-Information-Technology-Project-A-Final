import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { mapMarkerController } from '../controllers/mapMarkerController.ts';
import express from 'express';
import fs from 'fs';

const router = Router();

// GET all Map Markers
router.get('/', mapMarkerController.getAllMapMarkers);

// GET Map Marker by ID
router.get('/id/:id', mapMarkerController.getMapMarkerById);

// GET Map Marker by TenantID
router.get('/tenant/:tenantid', mapMarkerController.getMapMarkerByTenantId);

// GET Map Marker by ICON
router.get('/url/:icon', mapMarkerController.getMapMarkerByIcon);

// GET Map Marker by latitude
router.get('/url/:latitude', mapMarkerController.getMapMarkerByLat);

// GET Map Marker by longitude
router.get('/url/:longitude', mapMarkerController.getMapMarkerByLon);

// GET Map Marker by tooltipDirection
router.get('/url/:tooltipdirection', mapMarkerController.getMapMarkerByTooltipDirection);

// POST create new Map Marker 
router.post('/', mapMarkerController.createMapMarker);

// POST upload new icon for Map Marker
const ICONS_DIR = 'src/assets/icons/';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ICONS_DIR),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// POST upload new icon for Map Marker
router.post('/upload-icon', upload.single('icon'), (req: express.Request, res: express.Response): void => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }
  const iconKey = path.parse(req.file.filename).name;
  const iconUrl = `/src/assets/icons/${req.file.filename}`;
  res.json({ iconKey, iconUrl });
});

// GET all available icon filenames in /src/assets/icons/
router.get('/icons', (req, res) => {
  const iconsDir = path.join(process.cwd(), 'src/assets/icons');
  fs.readdir(iconsDir, (err, files) => {
    if (err) {
      res.status(500).json({ error: 'Failed to read icons directory' });
      return;
    }
    // Only return .svg files
    const icons = files
      .filter((file) => file.endsWith('.svg'))
      .map((file) => ({
        value: path.parse(file).name,
        label: path.parse(file).name.charAt(0).toUpperCase() + path.parse(file).name.slice(1),
        url: `/src/assets/icons/${file}`,
      }));
    res.json(icons);
  });
});

// PUT update Map Marker 
router.put('/:id', mapMarkerController.updateMapMarker);

// DELETE Map Marker 
router.delete('/:id', mapMarkerController.deleteMapMarker);

export default router;

