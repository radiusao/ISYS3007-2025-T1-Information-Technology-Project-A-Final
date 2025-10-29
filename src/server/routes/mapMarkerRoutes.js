import { Router } from 'express';
import { mapMarkerController } from '../controllers/mapMarkerController.js';
import { requireAuth, requireRole, requirePermission } from '../middleware/authMiddleware.js';
import { createRateLimit, uploadRateLimit } from '../middleware/rateLimitMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { sanitizeMiddleware } from '../utils/sanitizer.js';
import * as mapMarkerValidation from '../validations/mapMarkerValidation.js';
import { createFileUploadMiddleware, validateUploadedFile, handleFileUploadError } from '../middleware/fileValidationMiddleware.js';
import path from 'path';
import fs from 'fs';

const router = Router();

// Apply sanitization middleware to all routes
router.use(sanitizeMiddleware);

// GET all Map Markers - Public access
router.get('/', mapMarkerController.getAllMapMarkers);

// GET Map Marker by ID - Public access
router.get('/id/:id', validate(mapMarkerValidation.getMapMarkerByIdSchema), mapMarkerController.getMapMarkerById);

// GET Map Marker by TenantID - Public access
router.get('/tenant/:tenantid', validate(mapMarkerValidation.getMapMarkerByTenantIdSchema), mapMarkerController.getMapMarkerByTenantId);

// GET Map Marker by ICON - Public access
router.get('/url/:icon', validate(mapMarkerValidation.getMapMarkerByIconSchema), mapMarkerController.getMapMarkerByIcon);

// GET Map Marker by latitude - Public access
router.get('/url/:latitude', validate(mapMarkerValidation.getMapMarkerByLatitudeSchema), mapMarkerController.getMapMarkerByLat);

// GET Map Marker by longitude - Public access
router.get('/url/:longitude', validate(mapMarkerValidation.getMapMarkerByLongitudeSchema), mapMarkerController.getMapMarkerByLon);

// GET Map Marker by tooltipDirection - Public access
router.get('/url/:tooltipdirection', validate(mapMarkerValidation.getMapMarkerByTooltipDirectionSchema), mapMarkerController.getMapMarkerByTooltipDirection);

const ICONS_DIR = 'src/assets/icons/';

// Create secure file upload middleware for icons
const iconUpload = createFileUploadMiddleware('icon', ICONS_DIR);

// POST upload new icon for Map Marker - Requires authentication and mapmarkers.create permission
router.post('/upload-icon', 
  requireAuth, 
  requirePermission('mapmarkers', 'create'), 
  uploadRateLimit, 
  iconUpload.single('icon'),
  validateUploadedFile('icon'),
  validate(mapMarkerValidation.uploadIconSchema), 
  (req, res) => {
    const iconKey = path.parse(req.file.filename).name;
    const iconUrl = `/src/assets/icons/${req.file.filename}`;
    res.json({ iconKey, iconUrl });
  }
);

// GET all available icon filenames in /src/assets/icons/ - Public access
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

// POST create new Map Marker - Requires authentication and mapmarkers.create permission
router.post('/', requireAuth, requirePermission('mapmarkers', 'create'), createRateLimit, validate(mapMarkerValidation.createMapMarkerSchema), mapMarkerController.createMapMarker);

// PUT update Map Marker - Requires authentication and mapmarkers.update permission
router.put('/:id', requireAuth, requirePermission('mapmarkers', 'update'), createRateLimit, validate(mapMarkerValidation.updateMapMarkerSchema), mapMarkerController.updateMapMarker);

// DELETE Map Marker - Requires authentication and mapmarkers.delete permission
router.delete('/:id', requireAuth, requirePermission('mapmarkers', 'delete'), validate(mapMarkerValidation.deleteMapMarkerSchema), mapMarkerController.deleteMapMarker);

// Error handling for file uploads
router.use(handleFileUploadError);

export default router;
