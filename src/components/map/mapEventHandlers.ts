/**
 * Map event handling utilities for Leaflet maps with React integration.
 *
 * This module provides functions to set up various event handlers for Leaflet maps,
 * including fullscreen changes, zoom events, resize handling, geolocation tracking,
 * and device orientation changes. It's designed to work with React components
 * and provides cleanup functions for proper event listener management.
 *
 * @author Moss (mossy-isme)
 * @lastUpdate 6/7/25
 */
import * as L from "leaflet";
import {overlayMapBig} from "./mapOverlays";
import * as mapUtils from "./mapUtils";

/**
 * Interface representing options for handling map events.
 *
 * @interface MapEventHandlerOptions
 * @property {boolean} isMapFullscreen - Indicates whether the map is in fullscreen mode.
 * @property {(value: boolean) => void} setIsMapFullscreen - Callback function to set the fullscreen state of the map.
 * @property {boolean} overlaySelected - Indicates if an overlay is currently selected on the map.
 * @property {number} minZoom - The minimum zoom level allowed for the map.
 * @property {{ staticMarkerGroup: L.LayerGroup; dynamicMarkerGroup: L.LayerGroup; userMarker: L.Marker }} markerGroups - Object containing groups of map markers.
 * @property {React.MutableRefObject<L.Marker[]>} textLabelsRef - A reference to the text label markers on the map.
 * @property {(currentZoom: number) => void} scaleMarkersBasedOnZoom - Function to scale markers dynamically based on the current zoom level.
 */
export interface MapEventHandlerOptions {
    isMapFullscreen: boolean;
    setIsMapFullscreen: (value: boolean) => void;
    overlaySelected: boolean;
    minZoom: number;
    markerGroups: {
        staticMarkerGroup: L.LayerGroup; dynamicMarkerGroup: L.LayerGroup; userMarker: L.Marker;
    };
    textLabelsRef: React.MutableRefObject<L.Marker[]>;
    scaleMarkersBasedOnZoom: (currentZoom: number) => void;
}

/**
 * Sets up event handlers for a given Leaflet map instance to handle map interactions such as fullscreen changes and zoom levels.
 *
 * The method configures listeners for `fullscreenchange`, `zoomstart`, and `zoomend` events on the provided map instance.
 *
 * @param {L.Map} map - The Leaflet map instance to which event handlers will be attached.
 * @param {MapEventHandlerOptions} options - An object containing configuration options and callback functions for map event handling.
 * @param {boolean} options.isMapFullscreen - A boolean representing whether the map is currently in fullscreen mode.
 * @param {Function} options.setIsMapFullscreen - A callback function to update the fullscreen mode state of the map.
 * @param {Object} options.overlaySelected - The selected overlay layer on the map.
 * @param {number} options.minZoom - The minimum zoom level for displaying certain overlays or markers.
 * @param {Object} options.markerGroups - An object containing marker group layers for the map.
 * @param {L.LayerGroup} options.markerGroups.staticMarkerGroup - A static marker group layer.
 * @param {L.LayerGroup} options.markerGroups.dynamicMarkerGroup - A dynamic marker group layer.
 * @param {React.RefObject} options.textLabelsRef - A reference object for managing text labels on the map.
 * @param {Function} options.scaleMarkersBasedOnZoom - A function to scale markers dynamically based on the current zoom level.
 * @return {void} This function does not return any value but modifies the map instance behavior through event listeners.
 */
export function setupMapEventHandlers(map: L.Map, options: MapEventHandlerOptions) {
    const {
        isMapFullscreen,
        setIsMapFullscreen,
        overlaySelected,
        minZoom,
        markerGroups,
        textLabelsRef,
        scaleMarkersBasedOnZoom
    } = options;

    // Add touch event tracking for overlay sync
    let touchStartTime = 0;
    let lastTouchCount = 0;
    let overlayResyncTimeout: NodeJS.Timeout | null = null;

    const syncOverlay = () => {
        if (overlayResyncTimeout) {
            clearTimeout(overlayResyncTimeout);
        }

        overlayResyncTimeout = setTimeout(() => {
            if (map.hasLayer(overlayMapBig)) {
                const bounds = overlayMapBig.getBounds();
                overlayMapBig.setBounds(bounds);
                console.log("Overlay resynced after complex gesture");
            }
        }, 150);
    };

    // Track touch events to detect complex gestures
    map.getContainer().addEventListener('touchstart', (e: TouchEvent) => {
        touchStartTime = Date.now();
        lastTouchCount = e.touches.length;
    });

    map.getContainer().addEventListener('touchend', (_e: TouchEvent) => {
        const touchDuration = Date.now() - touchStartTime;
        const wasComplexGesture = lastTouchCount >= 2 && touchDuration > 200;

        if (wasComplexGesture && window.innerWidth < 1024) {
            // Wait for any animations to complete, then sync overlay
            setTimeout(syncOverlay, 300);
        }
    });

    map.on("fullscreenchange", function () {
        const isFullscreen = map.isFullscreen();
        setIsMapFullscreen(isFullscreen);

        mapUtils.updateOverlayVisibility(map, overlaySelected, minZoom, {
            staticMarkerGroup: markerGroups.staticMarkerGroup, dynamicMarkerGroup: markerGroups.dynamicMarkerGroup,
        }, textLabelsRef.current);

        setTimeout(() => {
            map.invalidateSize({
                animate: false, pan: false, debounceMoveend: true,
            });
            // Sync overlay after fullscreen change
            syncOverlay();
        }, 300);
    });

    map.on("zoomstart", () => {
        if (isMapFullscreen && window.innerWidth < 1024) {
            if (map.hasLayer(overlayMapBig)) {
                overlayMapBig.setOpacity(0.4);
            }
        }
    });

    map.on("zoomend", () => {
        const currentZoom = map.getZoom();
        console.log("Zoom ended, current zoom:", currentZoom);

        scaleMarkersBasedOnZoom(currentZoom);

        mapUtils.updateOverlayVisibility(map, overlaySelected, minZoom, {
            staticMarkerGroup: markerGroups.staticMarkerGroup, dynamicMarkerGroup: markerGroups.dynamicMarkerGroup,
        }, textLabelsRef.current);

        if (isMapFullscreen && window.innerWidth < 1024) {
            if (map.hasLayer(overlayMapBig)) {
                overlayMapBig.setOpacity(0.8);
            }
        }

        setTimeout(() => {
            map.invalidateSize({
                animate: false, pan: false, debounceMoveend: true
            });
            // Sync overlay after zoom
            syncOverlay();
        }, 800);
    });

    // Add moveend listener for additional sync
    map.on("moveend", () => {
        if (window.innerWidth < 1024) {
            syncOverlay();
        }
    });

    // Return cleanup function
    return () => {
        if (overlayResyncTimeout) {
            clearTimeout(overlayResyncTimeout);
        }
    };
}


/**
 * Sets up resize and orientation change event handlers to handle map resizing behavior in a fullscreen mode.
 *
 * @param {boolean} isMapFullscreen - Indicates whether the map is in fullscreen mode. Handlers execute only if this is true.
 * @param {React.RefObject<L.Map | null>} mapRef - A React ref object pointing to the Leaflet map instance.
 * @return {Function} A cleanup function that removes the resize and orientation change event listeners and clears the resize timeout.
 */
export function setupResizeHandlers(isMapFullscreen: boolean, mapRef: React.RefObject<L.Map | null>) {
    const handleResize = () => {
        if (mapRef && mapRef.current && isMapFullscreen) {
            clearTimeout((window as any)._resizeTimeout);
            (window as any)._resizeTimeout = setTimeout(() => {
                if (mapRef.current) {
                    mapRef.current.invalidateSize({
                        animate: false, pan: false,
                    });

                    // Sync overlay after resize
                    if (mapRef.current.hasLayer(overlayMapBig)) {
                        const bounds = overlayMapBig.getBounds();
                        overlayMapBig.setBounds(bounds);
                    }

                }
            }, 150);
        }
    };

    /**
     * handleOrientationChange
     *
     * This function is triggered to handle changes in device orientation. It adjusts
     * the size of the map component when the device orientation changes, ensuring proper
     * rendering. The function checks if the map reference exists and whether the map
     * is in fullscreen mode before performing the size invalid*/
    const handleOrientationChange = () => {
        if (mapRef && mapRef.current && isMapFullscreen) {
            setTimeout(() => {
                if (mapRef.current) {
                    mapRef.current.invalidateSize({
                        animate: false, pan: false,
                    });
                    // Sync overlay after orientation change
                    if (mapRef.current.hasLayer(overlayMapBig)) {
                        const bounds = overlayMapBig.getBounds();
                        overlayMapBig.setBounds(bounds);
                    }

                }
            }, 500);
        }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleOrientationChange);

    return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("orientationchange", handleOrientationChange);
        clearTimeout((window as any)._resizeTimeout);
    };
}




/**
 * Sets up geolocation tracking for a user marker, updating its position and accuracy in real-time.
 * This method returns a cleanup function that stops geolocation tracking and removes any associated layers.
 *
 * @param userMarker - The Leaflet marker to update with the user's current position.
 * @param map
 * @param options - Optional configuration for geolocation settings.
 * @param options.enableHighAccuracy - Whether to request high-accuracy locations. Defaults to `true`.
 * @param options.timeout - Maximum time (in milliseconds) the device is allowed to take to return a position. Defaults to `5000`.
 * @param options.maximumAge - Maximum age (in milliseconds) of a cached position before forcing a fresh location. Defaults to `0`.
 * @returns A cleanup function to stop tracking and perform necessary teardown actions.
 * @throws Will throw an error if the Geolocation API is not available or if permissions are denied.
 * @remarks This method combines `watchPosition` for live updates and periodic enforced position updates for reliability.
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API
 */
let initialSetup = true
// Define farm bounds
const farmBounds = L.latLngBounds(
    L.latLng(-28.634322, 153.552395), // top left
    L.latLng(-28.636864, 153.557453)  // bottom right
);
export function setupGeolocationTracking(userMarker: L.Marker, map: any, options: PositionOptions = {
    enableHighAccuracy: true, timeout: 5000, maximumAge: 0,
}) {


    function success(pos: any) {
        const crd = pos.coords;
        const position = L.latLng(crd.latitude, crd.longitude);

        userMarker.setLatLng(position);

        const userLatLng = userMarker.getLatLng();
        if (farmBounds.contains(userLatLng) && initialSetup) {
            map.panTo(userLatLng, { animate: true });
            initialSetup = false
        }

        // Update marker position and opacity
        userMarker.setOpacity(1);
        userMarker.setLatLng(position);


        console.log('Position updated:', crd.latitude, crd.longitude);
    }

    function error(err: any) {
        console.error(`Geolocation ERROR(${err.code}): ${err.message}`);
    }

    // Start watchPosition
    const watchId = navigator.geolocation.watchPosition(success, error, options);

    // Add periodic forced updates every 10 seconds
    const pollInterval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(success, error, {...options, maximumAge: 0} // Force fresh location
        );
    }, 10000);

    return () => {
        navigator.geolocation.clearWatch(watchId);
        clearInterval(pollInterval);

    };
}