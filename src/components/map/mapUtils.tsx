/**
 * @fileoverview Comprehensive utility module for Leaflet map functionality including marker management,
 * popup generation, tooltip configuration, overlay visibility control, device orientation handling,
 * and marker highlighting features. Provides both functional utilities and React hooks for interactive
 * map applications with dynamic content and responsive user interface elements.
 *
 * @author ...
 * @lastUpdate ...
 * @remarks This module integrates with Leaflet, React, DOMPurify, and HTML truncation libraries
 * to provide a complete solution for interactive map applications with sanitized content display.
 * @see Related modules: mapMarkers.ts for custom marker implementations
 */

import DOMPurify from "dompurify";
import truncate from "truncate-html";
import L from "leaflet";
import {JSX, useCallback, useEffect, useRef, useState} from "react";

/**
 * Generates an object with options for creating a Leaflet icon.
 *
 * @param {number | [number, number]} iconSize - The size of the icon, provided as a single number
 *        (interpreted as both width and height) or as a tuple [width, height].
 * @param {string} iconName - The name of the icon to be used. This is required if `iconUrl` is not provided.
 * @param {boolean} shadow - Determines whether a shadow is included in the icon options.
 * @param {string} [iconUrl] - Optional URL for a custom icon. If not provided, a built-in icon URL will
 *        be retrieved based on the iconName.
 * @return {L.IconOptions} An object containing configuration options for a Leaflet icon,
 *         including attributes like `iconUrl`, `iconSize`, `iconAnchor`, `popupAnchor`, and optionally shadow properties.
 * @throws {Error} Throws an error if the `iconName` is invalid and `iconUrl` is not provided.
 */
function iconOptionsGenerator(iconSize: number | [number, number], iconName: string, shadow: boolean, iconUrl?: string): L.IconOptions {
    const iconUrlSelected = iconUrl ?? getBuiltinIconUrl(iconName);

    if (!iconUrlSelected) {
        throw new Error("iconOptionsGenerator: Invalid icon name or missing iconUrl.");
    }

    const iconSizeArr: [number, number] = typeof iconSize === "number" ? [iconSize, iconSize] : iconSize;

    if (shadow) {
        if (iconName === "custom" || iconName === "fallback") {
            return {
                iconUrl: iconUrlSelected,
                iconSize: iconSizeArr,
                iconAnchor: [iconSizeArr[0] / 2, iconSizeArr[1]],
                popupAnchor: [0, -iconSizeArr[1] / 2],
                rotationOrigin: "center center",
            } as any;
        } else {
            return {
                iconUrl: iconUrlSelected,
                iconSize: iconSizeArr,
                iconAnchor: [iconSizeArr[0] / 2, iconSizeArr[1]],
                popupAnchor: [0, -iconSizeArr[1]],
                shadowUrl: "/src/assets/shadow.svg",
                shadowSize: [iconSizeArr[0] + 8, iconSizeArr[1] + 8],
                shadowAnchor: [(iconSizeArr[0] + 8) / 2, (iconSizeArr[1] + 8) / 2],
                rotationOrigin: "center center",
            } as any;
        }
    } else {
        return {
            iconUrl: iconUrlSelected,
            iconSize: iconSizeArr,
            iconAnchor: [iconSizeArr[0] / 2, iconSizeArr[1]],
            popupAnchor: [0, -iconSizeArr[1] / 2],
            rotationOrigin: "center center",
        } as any;
    }
}

/**
 * Retrieves the URL for a built-in icon based on the provided icon key.
 * If the icon key is found in the predefined map, the corresponding URL is returned.
 * Otherwise, a dynamic URL is generated and returned.
 *
 * @param {string} iconKey - The key identifying the icon whose URL is to be retrieved.
 * @return {string} The URL of the icon identified by the icon key.
 */
function getBuiltinIconUrl(iconKey: string): string {
    const iconUrlHelper: { [key: string]: string } = {
        fallback: "/src/assets/fallback.svg",
        icon_geolocation: "/src/assets/icon_geolocation.svg",
        icon: "/src/assets/icon.svg",
        playground: "/src/assets/icons/stone_playground.svg",
        react: "/src/assets/react.svg",
        shed: "/src/assets/icons/stone_shed.svg",
        toiletpaper: "/src/assets/icons/stone_toilet.svg",
        custom: "/src/assets/icon.svg",
    };

    if (iconUrlHelper[iconKey]) {
        return iconUrlHelper[iconKey];
    }

    return `/src/assets/icons/${iconKey}.svg`;
}

/**
 * Generates tooltip options based on the provided font size and tooltip direction.
 *
 * @param {string} fontSize - The font size to be applied to the tooltip. Must be one of "small", "medium", or "large".
 * @param {L.TooltipOptions["direction"]} directionVar - The direction of the tooltip. Determines its position relative to the target.
 * @return {L.TooltipOptions} An object containing the generated tooltip options including className, permanent, direction, and offset.
 * @throws {Error} If the fontSize is not one of the valid values: "small", "medium", or "large".
 */
function tooltipOptionsGenerator(fontSize: string, directionVar: L.TooltipOptions["direction"]): L.TooltipOptions {
    const validSizes = ["small", "medium", "large"];

    const directionToOffset: {
        [key in NonNullable<L.TooltipOptions["direction"]>]: L.PointExpression;
    } = {
        top: [0, -30], bottom: [0, 0], left: [-20, 0], right: [20, 0], center: [0, 0], auto: [0, 0],
    };

    if (validSizes.includes(fontSize)) {
        const offset = directionToOffset[directionVar || "top"];
        return {
            className: `mapTooltip ${fontSize} scaled`, permanent: true, direction: directionVar, offset: offset,
        };
    } else {
        throw new Error("tooltipOptionsGenerator: Invalid font size.");
    }
}

/**
 * Toggles the visibility of tooltips for all markers within the specified layer group.
 *
 * @param {L.LayerGroup} group - The layer group containing markers whose tooltips will be toggled.
 * @param {boolean} open - Determines whether to open or close the tooltips. If true, tooltips are opened; if false, tooltips are closed.
 * @return {void} No return value.
 */
function setTooltips(group: L.LayerGroup, open: boolean) {
    group.eachLayer((layer) => {
        if (layer instanceof L.Marker && layer.getTooltip()) {
            open ? layer.openTooltip() : layer.closeTooltip();
        }
    });
}

/**
 * Updates the visibility of overlays, tooltips, and text labels based on the map's current zoom level and user configurations.
 * This method dynamically adds or removes layers and markers on the map based on the provided parameters.
 *
 * @param {L.Map} map The Leaflet map instance used to determine zoom level and manage overlays and markers.
 * @param {boolean} overlaySelected A flag indicating whether the user selects the overlay feature.
 * @param {number} minZoom The minimum zoom level required to display overlays and labels.
 * @param {{ staticMarkerGroup: L.LayerGroup, dynamicMarkerGroup: L.LayerGroup }} markerGroups An object containing marker groups for static and dynamic overlays.
 * @param {L.Marker[]} textLabels An array of text label markers to be shown or hidden based on the zoom level and their configuration.
 * @return {void} Does not return a value, but updates the visibility of map elements directly.
 */
function updateOverlayVisibility(map: L.Map, overlaySelected: boolean, minZoom: number, markerGroups: {
    staticMarkerGroup: L.LayerGroup; dynamicMarkerGroup: L.LayerGroup;
}, textLabels: L.Marker[]) {
    const currentZoom = map.getZoom();
    const shouldShowElements = currentZoom >= minZoom && overlaySelected;

    console.log(`Updating overlay visibility - Zoom: ${currentZoom}, Overlay: ${overlaySelected}, Should show: ${shouldShowElements}`);

    setTooltips(markerGroups.staticMarkerGroup, shouldShowElements);
    setTooltips(markerGroups.dynamicMarkerGroup, shouldShowElements);

    textLabels.forEach((label, index) => {
        const adminSettings = (label as any)._adminSettings;
        console.log(`Label ${index}:`, {
            adminSettings: adminSettings,
            hasAdminSettings: !!adminSettings,
            minZoom: adminSettings?.minZoom,
            showLabel: adminSettings?.showLabel,
        });
        const labelMinZoom = adminSettings?.minZoom || 19;
        const showLabel = adminSettings?.showLabel !== false;

        const shouldShowLabel = showLabel && currentZoom >= labelMinZoom;

        if (shouldShowLabel && !map.hasLayer(label)) {
            console.log(`Adding text label at zoom ${currentZoom} (min: ${labelMinZoom})`);
            label.addTo(map);
        } else if (!shouldShowLabel && map.hasLayer(label)) {
            console.log(`Removing text label at zoom ${currentZoom} (min: ${labelMinZoom})`);
            map.removeLayer(label);
        }
    });
}

/**
 * Represents the state of device orientation and relevant metadata.
 *
 * It contains information about whether the orientation has been detected,
 * the current rotation angle, the last known angle, and timestamps associated
 * with the most recent and current updates.
 *
 * Properties:
 * - `orientationDetected`: A boolean indicating if the device orientation has been detected.
 * - `rotationAngle`: The current angle of rotation of the device, typically in degrees.
 * - `lastAngle`: The most recent angle recorded prior to the current rotation.
 * - `lastUpdateTime`: A timestamp indicating when the orientation state was last updated.
 * - `currentTime`: A timestamp representing the time at which the current state is recorded.
 */
interface OrientationState {
    orientationDetected: boolean;
    rotationAngle: number;
    lastAngle: number;
    lastUpdateTime: number;
    currentTime: number;
}

/**
 * Represents a collection of map markers, with a special marker for the user.
 * This interface extends the basic functionality of markers by allowing additional properties and methods.
 *
 * Properties:
 * - `userMarker`: A marker representing the user on the map. It includes a custom method `setRotationAngle`
 *   to set the rotation angle of the marker.
 * - Additional keys can be specified to store other markers or related data.
 */
interface MapMarkers {
    userMarker: L.Marker & { setRotationAngle: (angle: number) => void };

    [key: string]: any;
}

/**
 * Handles the device orientation event and updates the rotation of the user marker on the map.
 * Uses compass heading for cardinal direction orientation regardless of device orientation.
 *
 * @param {DeviceOrientationEvent} event - The orientation event containing the device's orientation data.
 * @param {MapMarkers} mapMarkers - An object containing the map markers, including the user marker to be updated.
 * @param {OrientationState} orientationState - An object tracking the device's orientation state and rotation details.
 * @return {void} This function does not return a value; it modifies the map markers and orientation state directly.
 */
function handleOrientation(event: DeviceOrientationEvent, mapMarkers: MapMarkers, orientationState: OrientationState): void {
    orientationState.currentTime = Date.now();

    // Log orientation data for debugging
    console.log('Device Orientation Event:', {
        alpha: event.alpha?.toFixed(2) ?? 'null',
        beta: event.beta?.toFixed(2) ?? 'null',
        gamma: event.gamma?.toFixed(2) ?? 'null',
        absolute: event.absolute,
        webkitCompassHeading: (event as any).webkitCompassHeading?.toFixed(2) ?? 'null',
        webkitCompassAccuracy: (event as any).webkitCompassAccuracy ?? 'null'
    });

    // Set orientation as detected
    if (!orientationState.orientationDetected) {
        orientationState.orientationDetected = true;
        console.log('Device orientation detection activated');
    }

    // Get compass heading - use webkitCompassHeading for iOS or alpha for Android
    let compassHeading: number | null = null;

    // iOS devices provide webkitCompassHeading (0-360, 0 = north)
    if ((event as any).webkitCompassHeading !== undefined) {
        compassHeading = (event as any).webkitCompassHeading;
    } 
    // Android devices use alpha (0-360, but 0 = arbitrary direction unless absolute=true)
    else if (event.absolute && event.alpha !== null) {
        // For Android with absolute=true, alpha is measured clockwise from north
        compassHeading = 360 - event.alpha;
    }
    // Fallback to alpha even if not absolute (less reliable)
    else if (event.alpha !== null) {
        compassHeading = 360 + event.alpha;
    }

    // If we have a valid compass heading, update the marker
    if (compassHeading !== null) {
        // Set rotation angle directly from compass heading
        orientationState.rotationAngle = compassHeading;

        // Update marker if enough time has passed and angle has changed significantly
        if (orientationState.currentTime - orientationState.lastUpdateTime > 100 &&
            Math.abs(orientationState.rotationAngle - orientationState.lastAngle) > 1) {
            mapMarkers.userMarker.setRotationAngle(orientationState.rotationAngle);
            orientationState.lastAngle = orientationState.rotationAngle;
            orientationState.lastUpdateTime = orientationState.currentTime;
        }
    }
}

    /**
 * Generates a React element for a popup with the given parameters.
 * @param {Object} params - The popup parameters object.
 * @param {string} params.title - The title of the popup.
 * @param {string} params.subtitle - The subtitle of the popup.
 * @param {string} params.description - The description of the popup.
 * @param {string} [params.website] - The website URL or email for the popup.
 * @param {boolean} [params.isVenue] - Whether this is a venue popup.
 * @param {string} [params.buttonText] - The text for the button.
 * @param {OnViewDetailsClick} [params.onViewDetailsClick] - Callback for view details button.
 * @param {L.LatLng} [params.markerLatLng] - The marker coordinates.
 * @returns A DOM element for the popup.
 */
function popupOptionsGenerator({
                                   title,
                                   subtitle,
                                   description,
                                   website,
                                   isVenue,
                                   onViewDetailsClick,
                                   markerLatLng,
                                   buttonText,
                               }: {
    title: string;
    subtitle?: string;
    description?: string;
    website?: string;
    isVenue?: boolean;
    onViewDetailsClick?: (tenantId: string, lat: number, lng: number) => void;
    markerLatLng: L.LatLng;
    buttonText?: string;
}) {
    const popupDiv = document.createElement("div");
    popupDiv.className = "map-popup";

    const titleElement = document.createElement("h6");
    titleElement.textContent = title;
    titleElement.style.marginBottom = "0.5rem";
    titleElement.style.fontWeight = "bold";
    popupDiv.appendChild(titleElement);

    if (subtitle && subtitle.trim() !== "") {
        const subtitleElement = document.createElement("p");
        subtitleElement.textContent = subtitle;
        subtitleElement.style.margin = "0rem";
        subtitleElement.style.fontSize = "0.9rem";
        subtitleElement.style.color = "#666";
        popupDiv.appendChild(subtitleElement);
    }

    if (description && description.trim() !== "") {
        const descriptionElement = document.createElement("div");
        descriptionElement.innerHTML = truncate(DOMPurify.sanitize(description, {
            USE_PROFILES: {html: true},
        }), {
            length: 150, ellipsis: "…",
        });
        descriptionElement.style.marginBottom = "1rem";
        descriptionElement.style.fontSize = "0.85rem";
        descriptionElement.style.lineHeight = "1.4";
        popupDiv.appendChild(descriptionElement);
    }

    const buttonContainer = document.createElement("div");
    buttonContainer.style.display = "flex";
    buttonContainer.style.gap = "0.5rem";
    buttonContainer.style.flexWrap = "wrap";

    const createDetailsButton = (buttonLabel: string): HTMLButtonElement => {
        const detailsButton = document.createElement("button");
        detailsButton.textContent = buttonLabel;
        detailsButton.className = "btn btn-sm btn-outline-dark";
        detailsButton.style.fontSize = "0.75rem";
        detailsButton.style.padding = "0.25rem 0.5rem";
        detailsButton.setAttribute("data-tenant-id", title);
        detailsButton.setAttribute("data-lat", markerLatLng.lat.toString());
        detailsButton.setAttribute("data-lng", markerLatLng.lng.toString());
        return detailsButton;
    };

    const hasDescription = description && description.trim() !== "" && description !== "<p><br></p>" && description !== "<p></p>";
    const hasContact = website && website.trim() !== "" && website !== "#";

    if ((hasDescription || hasContact) && onViewDetailsClick) {
        const buttonLabel = isVenue ? "More Details" : (buttonText || "More Details");
        const detailsButton = createDetailsButton(buttonLabel);
        buttonContainer.appendChild(detailsButton);
    }

    if (website && website.trim() !== "" && website.includes("@")) {
        const emailButton = document.createElement("button");
        emailButton.textContent = "Email Venue";
        emailButton.className = "btn btn-sm btn-outline-secondary";
        emailButton.style.fontSize = "0.75rem";
        emailButton.style.padding = "0.25rem 0.5rem";

        emailButton.addEventListener("click", (e) => {
            e.stopPropagation();
            window.open(`mailto:${website}`, "_blank");
        });

        buttonContainer.appendChild(emailButton);
    }

    if (buttonContainer.children.length > 0) {
        popupDiv.appendChild(buttonContainer);
    }

    return popupDiv;
}

/**
 * Creates the content of a detail popup which includes a close button and the tenant details.
 *
 * @param {boolean} isLoadingDetail - Flag indicating if the details are currently being loaded.
 * @param {any} selectedTenantForDetail - The tenant data to display in the detail popup.
 * @param {function} handleCloseDetailPopup - Function to handle closing the detail popup.
 * @param {React.ComponentType<{currentTenant: any}>} TenantDetailPopup - React component to render tenant details.
 * @return {JSX.Element} The JSX element representing the detail popup content.
 */
export function createDetailPopupContent(isLoadingDetail: boolean, selectedTenantForDetail: any, handleCloseDetailPopup: () => void, TenantDetailPopup: React.ComponentType<{
    currentTenant: any
}>): JSX.Element {
    return (<>
        <button
            onClick={handleCloseDetailPopup}
            className="map-detail-popup-close"
            aria-label="Close details"
        >
            &times;
        </button>
        <div className="map-detail-popup-content">
            {isLoadingDetail && <p>Loading details...</p>}
            {!isLoadingDetail && selectedTenantForDetail && (
                <TenantDetailPopup currentTenant={selectedTenantForDetail}/>)}
            {!isLoadingDetail && !selectedTenantForDetail && (<p>No details to display.</p>)}
        </div>
    </>);
}

/**
 * Custom hook to manage marker highlighting on a Leaflet map.
 *
 * This hook provides functionality to highlight markers on the map for a specified duration and clear the highlighting as needed.
 *
 * @param _mapRef A React reference to the Leaflet map instance.
 * @return An object containing the following:
 *         - highlightLatLng: The current latitude and longitude of the highlighted marker, or null if no marker is highlighted.
 *         - showHighlight: A boolean indicating whether the highlight is currently visible.
 *         - lastHighlightedMarkerId: A reference to the ID of the last highlighted marker, or null if none.
 *         - highlightMarker: A function to start highlighting a marker at a specific location for a given duration.
 *         - clearHighlight: A function to clear any active marker highlighting.
 */
export function useMarkerHighlighting(_mapRef: React.RefObject<L.Map | null>) {
    const [highlightLatLng, setHighlightLatLng] = useState<L.LatLngExpression | null>(null);
    const [showHighlight, setShowHighlight] = useState(false);
    const lastHighlightedMarkerId = useRef<string | null>(null);
    const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const highlightMarker = useCallback((latLng: L.LatLngExpression, duration: number = 6000) => {
        if (highlightTimeoutRef.current) {
            clearTimeout(highlightTimeoutRef.current);
            highlightTimeoutRef.current = null;
        }

        setHighlightLatLng(latLng);
        setShowHighlight(true);

        highlightTimeoutRef.current = setTimeout(() => {
            setShowHighlight(false);
            setHighlightLatLng(null);
            highlightTimeoutRef.current = null;
        }, duration);
    }, []);

    const clearHighlight = useCallback(() => {
        if (highlightTimeoutRef.current) {
            clearTimeout(highlightTimeoutRef.current);
            highlightTimeoutRef.current = null;
        }

        setShowHighlight(false);
        setHighlightLatLng(null);
        lastHighlightedMarkerId.current = null;
    }, []);

    useEffect(() => {
        return () => {
            if (highlightTimeoutRef.current) {
                clearTimeout(highlightTimeoutRef.current);
            }
        };
    }, []);

    return {
        highlightLatLng, showHighlight, lastHighlightedMarkerId, highlightMarker, clearHighlight,
    };
}

/**
 * Checks if a marker should be highlighted based on the provided marker ID, finds the corresponding marker, and highlights it on the map.
 *
 * @param {string | undefined} markerIdToFocus - The ID of the marker to focus on. If undefined, no action is performed.
 * @param {React.RefObject<L.Map | null>} mapRef - A reference to the Leaflet map object. The current map instance must be valid.
 * @param {function(string): L.Marker | null} findMarkerByTenantName - A function to find a marker by the tenant name, returning the corresponding Leaflet marker or null if not found.
 * @param {function(L.LatLngExpression, number=): void} highlightMarker - A function used to highlight the marker at a specific geographical location with an optional animation duration.
 * @param {React.MutableRefObject<string | null>} lastHighlightedMarkerId - A mutable ref object holding the ID of the last highlighted marker to prevent duplicate highlighting.
 * @return {boolean} Returns true if the marker is found and highlighted successfully, otherwise false.
 */
export function checkAndHighlightMarker(markerIdToFocus: string | undefined, mapRef: React.RefObject<L.Map | null>, findMarkerByTenantName: (tenantName: string) => L.Marker | null, highlightMarker: (latLng: L.LatLngExpression, duration?: number) => void, lastHighlightedMarkerId: React.MutableRefObject<string | null>): boolean {
    if (!markerIdToFocus || !mapRef.current) return false;
    if (lastHighlightedMarkerId.current === markerIdToFocus) return false;

    const decodedTenantName = decodeURIComponent(markerIdToFocus);
    const marker = findMarkerByTenantName(decodedTenantName);

    if (marker) {
        lastHighlightedMarkerId.current = markerIdToFocus;
        const latLng = (marker as L.Marker).getLatLng();
        mapRef.current.setView(latLng, 21);
        highlightMarker(latLng, 6000);
        console.log(`✅ Marker found and highlighted for: "${decodedTenantName}"`);
        return true;
    } else {
        console.warn(`❌ No marker found for tenant name: "${decodedTenantName}"`);
    }

    return false;
}


/**
 * Adjusts the scale of map markers based on the current zoom level.
 *
 * @param {number} currentZoom - The current zoom level of the map.
 * @param {{ staticMarkerGroup: L.LayerGroup; dynamicMarkerGroup: L.LayerGroup; userMarker: L.Marker }} markerGroups - An object containing marker groups and a user marker to be scaled.
 *    - staticMarkerGroup: A group of static marker elements.
 *    - dynamicMarkerGroup: A group of dynamic marker elements.
 *    - userMarker: A single marker representing a user location.
 * @return {void} Doesn't return any value.
 */
export function scaleMarkersBasedOnZoom(currentZoom: number, markerGroups: {
    staticMarkerGroup: L.LayerGroup; dynamicMarkerGroup: L.LayerGroup; userMarker: L.Marker;
}) {
    const minZoom = 18;
    const maxZoom = 21;

    const normalizedZoom = Math.max(0, Math.min(1, (currentZoom - minZoom) / (maxZoom - minZoom)));
    const scaleFactor = 0.6 + normalizedZoom * 0.6;

    console.log(`Scaling markers with factor: ${scaleFactor.toFixed(2)} at zoom ${currentZoom}`);

    markerGroups.staticMarkerGroup.eachLayer((marker) => {
        if (marker instanceof L.Marker) {
            scaleMarkerElement(marker, scaleFactor);
        }
    });

    markerGroups.dynamicMarkerGroup.eachLayer((marker: L.Layer) => {
        if (marker instanceof L.Marker) {
            scaleMarkerElement(marker, scaleFactor);
        }
    });

    scaleMarkerElement(markerGroups.userMarker, scaleFactor);
}

/**
 * Adjusts the scale of a given Leaflet marker (and its corresponding shadow, if present) by applying a CSS transform.
 *
 * @param {L.Marker} marker - The Leaflet marker whose scale should be adjusted.
 * @param {number} scaleFactor - The factor by which to scale the marker. A value of 1 represents the default size, values greater than 1 increase in size, and values less than 1 decrease size.
 * @return {void} Does not return a value.
 */
export function scaleMarkerElement(marker: L.Marker, scaleFactor: number) {
    try {
        const markerElement = (marker as any)._icon as HTMLElement;
        const shadowElement = (marker as any)._shadow as HTMLElement;

        if (markerElement) {
            const existingTransform = markerElement.style.transform || "";
            const transformWithoutScale = existingTransform
                .replace(/scale\([^)]*\)/g, "")
                .trim();

            markerElement.style.transform = transformWithoutScale ? `${transformWithoutScale} scale(${scaleFactor})` : `scale(${scaleFactor})`;
            markerElement.style.transition = "transform 0.3s ease-in-out";
        }

        if (shadowElement) {
            const existingShadowTransform = shadowElement.style.transform || "";
            const shadowTransformWithoutScale = existingShadowTransform
                .replace(/scale\([^)]*\)/g, "")
                .trim();

            shadowElement.style.transform = shadowTransformWithoutScale ? `${shadowTransformWithoutScale} scale(${scaleFactor})` : `scale(${scaleFactor})`;
            shadowElement.style.transition = "transform 0.3s ease-in-out";
        }
    } catch (error) {
        console.warn("Failed to scale marker:", error);
    }
}


export {
    iconOptionsGenerator,
    updateOverlayVisibility,
    popupOptionsGenerator,
    tooltipOptionsGenerator,
    setTooltips,
    getBuiltinIconUrl,
    handleOrientation,
};
export type {OrientationState, MapMarkers};
