/**
 * Utility functions for handling asynchronous loading of Leaflet map components.
 *
 * This module provides functions to wait for various Leaflet layers and markers
 * to finish loading their visual content before proceeding with operations that
 * depend on fully rendered map elements.
 *
 * @example
 * ```typescript
 * import { waitForAllLoadables } from './mapLoadUtils';
 *
 * const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png');
 * const markers = [L.marker([51.5, -0.09]), L.marker([51.51, -0.1])];
 *
 * await waitForAllLoadables([tileLayer], markers);
 * console.log('All map components have finished loading');
 * ```
 *
 * @fileoverview Map loading utilities for Leaflet components
 * @author Mossy @mossy-isme
 * @since 28/5/2025
 */

import * as L from "leaflet";

/**
 * Given any Leaflet layer (TileLayer or ImageOverlay), returns a promise
 * that resolves when it’s finished loading its visuals.
 */
function waitForLayerLoad(layer: L.TileLayer | L.ImageOverlay): Promise<void> {
    return new Promise((resolve) => {
        if (layer instanceof L.TileLayer) {
            layer.once("load", () => resolve());
        } else {
            const img = (layer as any)._image as HTMLImageElement | undefined;
            if (!img) return resolve();
            if (img.complete) return resolve();
            img.onload = () => resolve();
            img.onerror = () => resolve();
        }
    });
}


/**
 * Given a Marker, waits for its underlying <img> icon to fully load.
 */
function waitForMarkerImage(marker: L.Marker): Promise<void> {
    return new Promise((resolve) => {
        /**
         * A function that checks if an image element associated with a marker is fully loaded.
         * If the element exists and is an image, it resolves when the image is loaded or encounters an error.
         * If the element does not exist or is not fully loaded, the function retries after a delay.
         */
        const checkImage = () => {
            const el = marker.getElement() as HTMLImageElement | null;
            if (el?.tagName === "IMG") {
                if (el.complete) return resolve();
                el.onload = () => resolve();
                el.onerror = () => resolve();
            } else {
                setTimeout(checkImage, 50);
            }
        };
        checkImage();
    });
}

/**
 * Waits for *all* of the provided layers and markers to load.
 */
export function waitForAllLoadables(layers: Array<L.TileLayer | L.ImageOverlay>, markers: L.Marker[] = []): Promise<void> {
    const layerPromises = layers.map(waitForLayerLoad);
    const markerPromises = markers.map(waitForMarkerImage);
    return Promise.all([...layerPromises, ...markerPromises]).then(() => {
    });
}
