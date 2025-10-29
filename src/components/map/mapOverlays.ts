/**
 * A pre-configured Leaflet image overlay for displaying a large overlay map.
 * This overlay is positioned over specific geographical coordinates and includes
 * fallback handling for loading errors.
 *
 * @author Moss (mossy-isme)
 * @lastUpdate 6/7/25
 */
import * as L from "leaflet";

export const overlayMapBig = L.imageOverlay(
    "/src/assets/overlayMap-Big.png",
    [
        [-28.637103, 153.54945],
        [-28.631715, 153.562275],
    ],
    {
        opacity: 0.8,
        interactive: false,
        crossOrigin: true,
        errorOverlayUrl: "/src/assets/fallbackTile.png",
    }
);