/**
 * @fileoverview Map markers functionality for the Farm Web App.
 *
 * This module provides comprehensive map marker management including:
 * - Icon registration system for both built-in and dynamic icons
 * - Custom marker creation with tooltips and popups
 * - Static and dynamic marker layer management
 * - SVG icon size detection and scaling
 * - Database-driven marker icon loading
 * - Interactive marker scaling effects
 *
 * The module supports various marker types including farmhouse, shed,
 * playground, and custom icons loaded from URLs or the database.
 *
 * @author Moss @mossy-isme
 * @since  7/6/2025
 */
import * as L from "leaflet";
import * as mapUtils from "./mapUtils.tsx";
import {fetchFromAPI} from "../../utils/apiUtils";
import {Maker} from "./useFetchMakers";

/**
 * Represents the specification for a static marker used in mapping interfaces.
 *
 * @interface
 * @property {[number, number]} coords - The geographical coordinates [latitude, longitude] for the marker's location.
 * @property {string} key - A unique string key identifier for the marker.
 * @property {string} label - A label or title associated with the marker.
 * @property {"small" | "medium" | "large"} tooltipSize - Specifies the size category of the tooltip associated with the marker.
 * @property {L.TooltipOptions["direction"]} tooltipDir - Determines the directional property for the tooltip display relative to the marker.
 */
export interface StaticMarkerSpec {
    coords: [number, number];
    key: string;
    label: string;
    tooltipSize: "small" | "medium" | "large";
    tooltipDir: L.TooltipOptions["direction"];
}

/**
 * Type definition for a callback function triggered when viewing details.
 *
 * This function is expected to execute when the user requests to view detailed information,
 * typically identified by a unique tenant and geographical location coordinates (latitude and longitude).
 *
 * @callback OnViewDetailsClick
 * @param {string} tenantId - A unique identifier for the tenant.
 * @param {number} lat - The latitude coordinate of the location.
 * @param {number} lng - The longitude coordinate of the location.
 */
export type OnViewDetailsClick = (tenantId: string, lat: number, lng: number) => void;

/**
 * The default size (in pixels) to be used for icons when no explicit size is specified.
 * This value is commonly used as a standard icon dimension across the application.
 *
 * @constant {number}
 */
const DEFAULT_ICON_SIZE = 64;

/**
 * Interface representing options for customizing a marker. Extends the base `L.MarkerOptions`.
 *
 * This interface allows for defining additional properties for a marker, such as a unique identifier.
 *
 * Extends:
 * - L.MarkerOptions: Built-in Leaflet marker options for configuration like coordinates, icons, etc.
 *
 * Properties:
 * - markerId (optional): A unique string identifier for the marker. This can be used to distinguish
 *   markers or manage them programmatically.
 */
interface CustomMarkerOptions extends L.MarkerOptions {
    markerId?: string;
}

/**
 * A custom marker class that extends the functionality of Leaflet's L.Marker.
 * Allows for the addition of an optional markerId property to uniquely identify markers.
 *
 * @extends L.Marker
 *
 * @param {L.LatLngExpression} latlng - The geographical point where the marker will be added.
 * @param {CustomMarkerOptions} options - An object specifying marker-related options, including custom properties.
 *
 * @property {string} [markerId] - An optional unique identifier for the custom marker.
 */
export class CustomMarker extends L.Marker {
    markerId?: string;

    constructor(latlng: L.LatLngExpression, options: CustomMarkerOptions) {
        super(latlng, options);
        this.markerId = options.markerId;
    }
}

/**
 * A constant array containing strings that represent the names of built-in icons.
 * These icon names can be used to refer to specific predefined icons within the system.
 *
 * Variable Details:
 * - "custom" represents a user-defined or unspecified icon.
 * - "fallback" serves as a default or backup icon.
 * - "farmhouse" typically signifies a farmhouse-related icon.
 * - "shed" is used to denote a shed or a similar structure.
 * - "playground" represents a playground-related element or location.
 * - "toiletpaper" is associated with an icon depicting toilet paper.
 */
const BUILTIN_ICONS = ["custom", "fallback", "farmhouse", "shed", "playground", "toiletpaper",];

/**
 * Represents a collection of icons where keys are string identifiers
 * and values are Leaflet Icon instances.
 *
 * This record is used to store and manage a set of icons for mapping
 * purposes in a Leaflet-based application.
 */
export const icons: Record<string, L.Icon> = {};

/**
 * Fetches and calculates the size of an SVG icon from the provided URL.
 *
 * @param {string} iconUrl - The URL of the SVG icon to fetch.
 * @return {Promise<[number, number]>} A promise resolving to a tuple containing the width and height of the SVG icon.
 */
export async function fetchSvgSize(iconUrl: string): Promise<[number, number]> {
    try {
        const res = await fetch(iconUrl);
        const svgText = await res.text();
        let width = 64, height = 64;

        /**
         * A RegExp match result for extracting the viewBox dimensions from an SVG string.
         * The variable contains the result of matching a regular expression against
         * a string containing SVG content to identify the `viewBox` attribute's values.
         * Specifically, it captures the width and height values from the `viewBox` definition.
         *
         * The regular expression used is `/viewBox="[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)"/`,
         * which targets the `viewBox` attribute specifying four numeric values for
         * x, y, width, and height, and captures the width and height values.
         *
         * The matched result, if found, typically includes:
         * - Index 0: The entire matched viewBox*/
        const viewBoxMatch = svgText.match(/viewBox="[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)"/);
        if (viewBoxMatch) {
            width = parseFloat(viewBoxMatch[1]);
            height = parseFloat(viewBoxMatch[2]);
        } else {
            const widthMatch = svgText.match(/width="([\d.]+)"/);
            const heightMatch = svgText.match(/height="([\d.]+)"/);
            if (widthMatch && heightMatch) {
                width = parseFloat(widthMatch[1]);
                height = parseFloat(heightMatch[1]);
            }
        }

        if (height > 64) {
            const scaleFactor = 64 / height;
            width = width * scaleFactor;
            height = 64;
        }
        if (width !== 0) {
            const aspectRatio = height / width;
            height = Math.min(64, Math.round(aspectRatio * 64));
            width = 64;
        } else {
            width = 64;
            height = 64;
        }
        return [width, height];
    } catch {
        return [64, 64];
    }
}

/**
 * Registers the built-in icons used within the application.
 * This method fetches and processes the size for SVG icons, generates appropriate icon options,
 * and updates the `icons` collection with the created icons. Custom user icon is also set if available.
 *
 * @return {Promise<void>} A promise that resolves once all built-in icons have been registered and updated.
 */
export async function registerBuiltinIcons() {
    for (const key of BUILTIN_ICONS) {
        try {
            const iconUrl = mapUtils.getBuiltinIconUrl(key);
            const size: [number, number] = iconUrl.endsWith(".svg") ? await fetchSvgSize(iconUrl) : [DEFAULT_ICON_SIZE, DEFAULT_ICON_SIZE];
            icons[key] = L.icon(mapUtils.iconOptionsGenerator(size, key, true, iconUrl));
        } catch (e) {
            console.warn(`Icon "${key}" could not be registered:`, e);
        }
    }
    if (icons.custom) {
        userMarker.setIcon(icons.custom);
    }
}

/**
 * Registers a dynamic icon with the specified key, URL, and size into the application.
 * The icon is generated and stored for later use in the mapping functionality.
 *
 * @param {string} iconKey - A unique identifier for the icon.
 * @param {string} iconUrl - The URL where the icon image is located.
 * @param {[number, number]} [size=[DEFAULT_ICON_SIZE, DEFAULT_ICON_SIZE]] - An array representing the width and height dimensions of the icon.
 * @return {void} Does not return a value.
 */
export function registerDynamicIcon(iconKey: string, iconUrl: string, size: [number, number] = [DEFAULT_ICON_SIZE, DEFAULT_ICON_SIZE]) {
    icons[iconKey] = L.icon(mapUtils.iconOptionsGenerator(size, iconKey, true, iconUrl));
}

/**
 * Registers an SVG icon from a specified URL.
 *
 * @param {string} iconKey - The unique identifier for the SVG icon.
 * @param {string} iconUrl - The URL of the SVG icon to be registered.
 * @return {Promise<void>} A promise that resolves when the SVG icon is successfully registered.
 */
export async function registerSvgIconFromUrl(iconKey: string, iconUrl: string) {
    const size = await fetchSvgSize(iconUrl);
    registerDynamicIcon(iconKey, iconUrl, size);
}

/**
 * Logs the available icon keys from the `icons` object and returns them as an array.
 * This method is typically used for debugging purposes to check the list of keys.
 *
 * @return {string[]} An array of keys representing the available icons in the `icons` object.
 */
export function debugAvailableIcons() {
    console.log("Available icon keys:", Object.keys(icons));
    return Object.keys(icons);
}

/**
 * Retrieves a marker icon by its name. If the specified icon name is not found,
 * it attempts to dynamically generate the icon or returns a fallback icon.
 *
 * @param {string} iconName The name of the icon to retrieve.
 * @return {L.Icon} The Leaflet marker icon corresponding to the given name, or a fallback icon if not found.
 */
export function getMarkerIcon(iconName: string): L.Icon {
    if (!iconName) {
        console.warn("Icon name is undefined or empty, using fallback");
        if (!icons["fallback"]) {
            icons["fallback"] = createEmergencyIcon();
        }
        return icons["fallback"];
    }

    if (icons[iconName]) {
        return icons[iconName];
    }

    console.log(`Icon '${iconName}' not found in registry, attempting to load dynamically`);

    try {
        const iconUrl = mapUtils.getBuiltinIconUrl(iconName);
        console.log(`Generated URL for dynamic icon '${iconName}': ${iconUrl}`);

        const tempIcon = L.icon(mapUtils.iconOptionsGenerator([64, 64], iconName, true, iconUrl));

        icons[iconName] = tempIcon;
        console.log(`Registered dynamic icon: '${iconName}'`);

        return tempIcon;
    } catch (e) {
        console.warn(`Failed to create dynamic icon for ${iconName}:`, e);

        if (!icons["fallback"]) {
            icons["fallback"] = createEmergencyIcon();
        }
        return icons["fallback"];
    }
}

/**
 * Creates an emergency fallback icon for use in mapping applications or other visual contexts.
 * This icon is represented as a red circle within an SVG image and uses specific options generated via the `iconOptionsGenerator`.
 *
 * @return {Object} Returns an instance of a Leaflet `L.icon` object initialized with the emergency fallback icon options.
 */
function createEmergencyIcon() {
    console.warn("Creating emergency fallback icon");
    return L.icon(mapUtils.iconOptionsGenerator([64, 64], "fallback", true, "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='64' height='64'%3E%3Ccircle cx='12' cy='12' r='10' fill='%23ff4444'/%3E%3C/svg%3E"));
}

/**
 * Represents a Leaflet marker on the map.
 *
 * The `userMarker` is initialized with specific options including its position,
 * opacity, icon, rotation angle, and interaction settings.
 *
 * Properties:
 * - Position: Set to coordinates [0, 0] by default.
 * - Opacity: Initial value is 0, making it invisible.
 * - Icon: Assigned a specific icon from the `icons` collection with the key "fallback".
 * - Rotation Angle: Rotated by 90 degrees from the default orientation.
 * - Interactivity: Set to false, making the marker non-interactive.
 *
 * Use this marker instance to place a non-interactive object on the map,
 * primarily serving as a fallback or placeholder visual element.
 */
export const userMarker = L.marker([0, 0], {
    opacity: 0, icon: icons["fallback"], rotationAngle: undefined, interactive: false,
});

/**
 * Represents a collection of static marker specifications, each defining details
 * for a specific marker such as its geographic coordinates, label, tooltip size,
 * and display direction.
 *
 * This variable contains an array of objects, where each object specifies:
 * - `coords`: Array of two numbers representing the latitude and longitude of the marker.
 * - `key`: A unique key or identifier for the marker.
 * - `label`: A string representing the label or name of the marker.
 * - `tooltipSize`: The size of the tooltip displayed for the marker, such as "small".
 * - `tooltipDir`: The direction where the tooltip is positioned relative to the marker, such as "bottom" or "top".
 *
 * It is designed for defining and visualizing fixed markers on a map with metadata
 * that provides additional context through tooltips and labels.
 */
export const STATIC_MARKERS: StaticMarkerSpec[] = [{
    coords: [-28.63601908570339, 153.55402260602753],
    key: "toiletpaper",
    label: "Toilet",
    tooltipSize: "small",
    tooltipDir: "bottom",
}, {
    coords: [-28.63562359175175, 153.553525061802],
    key: "playground",
    label: "Playground",
    tooltipSize: "small",
    tooltipDir: "top",
}, {
    coords: [-28.6360202627665, 153.55425736414372],
    key: "shed",
    label: "AG Shed",
    tooltipSize: "small",
    tooltipDir: "bottom",
}, {
    coords: [-28.636234488032166, 153.5541862065639],
    key: "shed",
    label: "AG Shed - 2",
    tooltipSize: "small",
    tooltipDir: "bottom",
},];

/**
 * Retrieves a list of all available icons, each formatted with a value and a label.
 *
 * @return {Array<Object>} An array of objects where each object represents an available icon.
 * Each object contains:
 * - `value`: A string representing the icon's key.
 * - `label`: A formatted string representing the display name of the icon.
 */
export function getAllAvailableIcons() {
    return Object.keys(icons).map((iconName) => ({
        value: iconName, label: iconName.charAt(0).toUpperCase() + iconName.slice(1).replace(/([A-Z])/g, " $1"),
    }));
}

/**
 * A Leaflet feature group that groups and manages a collection of static markers.
 *
 * This feature group is initialized with an empty feature collection and is ideal
 * for handling and organizing static marker layers in a Leaflet map. Use this group
 * to add, remove, or interact with markers collectively.
 *
 * It supports the standard methods and events associated with Leaflet feature groups,
 * allowing for streamlined management of multiple marker layers.
 */
export const staticMarkerGroup = L.featureGroup([]);

/**
 * A variable representing a dynamic group of map markers.
 *
 * This feature group is utilized to manage and manipulate a collection of markers on a map dynamically.
 * It allows for grouping related markers, applying shared functionality, and efficiently handling
 * marker operations as a whole.
 *
 * @type {L.FeatureGroup}
 */
export const dynamicMarkerGroup = L.featureGroup([]);

/**
 * Dynamically adjusts the scale and position of a Leaflet marker's icon element.
 *
 * @param {boolean} up - Determines if the marker should scale up or reset to its original size.
 *                       If `true`, scales the marker icon down to 95% of its original size.
 *                       If `false`, resets the marker icon to its original dimensions.
 * @returns {(event: L.LeafletEvent) => void} - A function that processes a Leaflet event to scale
 *                                              the marker's icon.
 *
 * The function modifies the `style` properties of the element representing the marker's icon.
 * When scaling up (`up` is `true`), it decreases the icon's size by 5% and recalculates
 * `marginLeft` and `marginTop` for proper alignment.
 * When `up` is `false`, the function restores the marker's icon to its original width, height,
 * and alignment based on its `iconSize`.
 *
 * Scenarios when no scaling occurs:
 * - If the marker icon element (`_icon`) is not defined or properly retrieved.
 * - If the icon size (`icon.options.iconSize`) is unavailable in the marker's options while resetting.
 */
export const scaleMarker = (up: boolean) => (event: L.LeafletEvent) => {
    const marker = event.target as L.Marker & { _icon?: HTMLElement };
    const markerEl = marker._icon;
    if (!markerEl) return;

    const computedStyle = getComputedStyle(markerEl);
    const initialWH = parseFloat(computedStyle.width);

    if (up) {
        const scaledWH = initialWH * 0.95 + "px";
        const scaledMarginLeft = "-" + (initialWH * 0.95) / 2 + "px";
        const scaledMarginTop = "-" + initialWH * 0.95 + "px";

        markerEl.style.width = scaledWH;
        markerEl.style.height = scaledWH;
        markerEl.style.marginLeft = scaledMarginLeft;
        markerEl.style.marginTop = scaledMarginTop;
    } else {
        const icon = marker.options.icon as L.Icon;
        const iconSize = icon.options.iconSize;
        if (!iconSize) return;

        const originalWH = Array.isArray(iconSize) ? iconSize[0] : iconSize.x;
        const sizeStr = originalWH + "px";
        const scaledMarginLeft = "-" + originalWH / 2 + "px";
        const scaledMarginTop = "-" + originalWH + "px";
        markerEl.style.width = sizeStr;
        markerEl.style.height = sizeStr;
        markerEl.style.marginLeft = scaledMarginLeft;
        markerEl.style.marginTop = scaledMarginTop;
    }
};

/**
 * Attaches scaling event handlers to a Leaflet marker. Enables scaling on specific user interactions.
 *
 * @param {L.Marker} marker - The Leaflet marker to which scale event handlers will be attached.
 * @return {void} Does not return a value.
 */
export function attachScaleHandlers(marker: L.Marker) {
    marker.on("mousedown", scaleMarker(true));
    marker.on("touchstart", scaleMarker(true));
    marker.on("mouseup", scaleMarker(false));
    marker.on("touchend", scaleMarker(false));
}

/**
 * Fetches map markers from the API and registers unique icons, either as SVGs or dynamic icons.
 *
 * The method retrieves icon data from the specified API endpoint, filters and processes unique markers,
 * and registers them based on their format (SVG or other). Any errors during the process are logged
 * to the console without halting execution.
 *
 * @return {Promise<void>} A promise that resolves when the icon registration process is complete.
 */
export async function registerDbIconsFromApi() {
    try {
        const dbMarkers = await fetchFromAPI<any[]>("/mapmarkers/");
        const uniqueIcons = Array.from(new Map(dbMarkers
            .filter((m) => m.icon && m.iconUrl)
            .map((m) => [m.icon, {key: m.icon, url: m.iconUrl}])).values());
        await Promise.all(uniqueIcons.map(async ({key, url}) => {
            if (url.endsWith(".svg")) {
                await registerSvgIconFromUrl(key, url);
            } else {
                registerDynamicIcon(key, url);
            }
        }));
    } catch (e) {
        console.warn("Failed to register DB icons:", e);
    }
}


/**
 * Creates a dynamic map marker with optional popup and tooltip functionalities based on the provided marker data.
 *
 * @param {Maker} makerData - The data used to generate the marker, including its coordinates, icon, tooltip, and popup information.
 * @param {OnViewDetailsClick} [onViewDetailsClickHandler] - Optional callback invoked when the "view details" button in the popup is clicked.
 * @return {CustomMarker|null} Returns a `CustomMarker` instance if the marker is successfully created; otherwise, returns `null`.
 */
export function createDynamicMarker(makerData: Maker, onViewDetailsClickHandler?: OnViewDetailsClick): CustomMarker | null {
    if (!makerData?.mapMarker?.latitude || !makerData?.mapMarker?.longitude) {
        return null;
    }

    const hasDescription = makerData.description && makerData.description.trim() !== "" && makerData.description !== "<p><br></p>" && makerData.description !== "<p></p>";

    const hasContact = makerData.website && makerData.website.trim() !== "" && makerData.website !== "#";

    const shouldHavePopup = Boolean(hasDescription || hasContact || makerData.isVenue);

    const coords: L.LatLngTuple = [makerData.mapMarker.latitude, makerData.mapMarker.longitude,];
    const markerLatLng = L.latLng(coords[0], coords[1]);

    const iconKey = makerData.mapMarker.icon || "fallback";
    const iconToUse = getMarkerIcon(iconKey);

    if (!iconToUse) {
        console.warn(`Icon not found for key: ${iconKey}. Using fallback for ${makerData.tenantName}.`);
    }

    const marker = new CustomMarker(coords, {
        icon: iconToUse || getMarkerIcon("fallback"),
        alt: makerData.tenantName || "Map Marker",
        markerId: makerData.id || makerData.url,
        interactive: shouldHavePopup,
    });

    if (shouldHavePopup) {
        const popupContentElement = mapUtils.popupOptionsGenerator({
            title: makerData.tenantName || "Unnamed Location",
            subtitle: makerData.category || "",
            description: hasDescription ? makerData.description : "",
            website: hasContact ? makerData.website : "",
            isVenue: makerData.isVenue,
            onViewDetailsClick: onViewDetailsClickHandler,
            markerLatLng: markerLatLng,
            buttonText: makerData.isVenue ? "More Details" : "More Details...",
        });

        marker.bindPopup(popupContentElement);

        const handleDetailsBtnClick = (e: Event) => {
            const button = e.currentTarget as HTMLButtonElement;
            const tenantId = button.getAttribute("data-tenant-id");
            const latStr = button.getAttribute("data-lat");
            const lngStr = button.getAttribute("data-lng");

            if (tenantId && latStr && lngStr && onViewDetailsClickHandler) {
                onViewDetailsClickHandler(tenantId, parseFloat(latStr), parseFloat(lngStr));
                marker.closePopup();
            }
        };

        marker.on("popupopen", () => {
            const popupNode = marker.getPopup()?.getElement();
            if (popupNode) {
                const detailButton = popupNode.querySelector("button[data-tenant-id]");
                if (detailButton && onViewDetailsClickHandler) {
                    detailButton.removeEventListener("click", handleDetailsBtnClick);
                    detailButton.addEventListener("click", handleDetailsBtnClick);
                }
            }
        });
    }

    if (makerData.tenantName && makerData.mapMarker.tooltipDirection) {
        marker.bindTooltip(makerData.tenantName, mapUtils.tooltipOptionsGenerator(makerData.website !== "" ? "medium" : "small", makerData.mapMarker.tooltipDirection as L.Direction));
    }

    return marker;
}