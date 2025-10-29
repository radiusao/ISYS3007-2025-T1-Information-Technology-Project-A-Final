/**
 * GeoJSON layer utilities for creating interactive and non-interactive Leaflet map layers.
 * This module provides functionality for creating GeoJSON layers with text labels, polygon centroids,
 * and area calculations for mapping applications.
 *
 * @author Moss (mossy-isme)
 * @lastUpdate 9/6/25
 */

import * as L from "leaflet";
import {GeoJSONData, getStyleForFeature} from "../../utils/geoJsonUtils";
import React from "react";

/**
 * Options for configuring a GeoJSON layer and its interactions.
 */
export interface GeoJSONLayerOptions {
    onFeatureClick: (feature: any, layer: L.Layer, centerLatLng?: L.LatLng | null) => void;
    onPolygonSelect: (layer: L.Layer | null) => void;
    selectedPolygon: L.Layer | null;
    textLabelsRef: React.MutableRefObject<L.Marker[]>;
}

/**
 * Creates a GeoJSON layer for a Leaflet map, consisting of both interactive and non-interactive features.
 *
 * @param {L.Map} map - The Leaflet map instance where the GeoJSON layer will be added.
 * @param {GeoJSONData} data - The GeoJSON data used to create the layer.
 * @param {GeoJSONLayerOptions} options - Additional options for configuring the GeoJSON layer, including event callbacks and references to other map elements.
 * @param {function} options.onFeatureClick - Callback triggered on feature click, with information about the clicked feature, layer, and center position.
 * @param {function} options.onPolygonSelect - Callback triggered when a polygon is selected.
 * @param {L.Layer | null} options.selectedPolygon - The currently selected polygon layer, if applicable.
 * @param {React.MutableRefObject<L.Layer[]>} options.textLabelsRef - Reference to manage dynamically created text labels on the map.
 * @return {L.GeoJSON} A composite GeoJSON LayerGroup containing both interactive and non-interactive layers. The returned layer is ready to be added to a given Leaflet map.
 */
export function createGeoJSONLayer(map: L.Map, data: GeoJSONData, options: GeoJSONLayerOptions): L.GeoJSON {
    const {onFeatureClick, onPolygonSelect, selectedPolygon, textLabelsRef} = options;

    textLabelsRef.current.forEach((label) => {
        if (map.hasLayer(label)) {
            map.removeLayer(label);
        }
    });
    textLabelsRef.current = [];

    /**
     * Determines if a given feature has a valid description.
     *
     * This function checks the `description` property of the `properties` object
     * within the provided feature. A description is considered valid if it:
     * - Exists and is not undefined or null.
     * - Is not an empty string after trimming whitespace.
     * - Is not equal to "<p><br></p>" or "<p></p>".
     *
     * @param {any} feature - The feature object to evaluate. Expected to have a `properties` object
     *                        with an optional `description` field.
     * @returns {boolean} Returns true if the description is valid, otherwise false.
     */
    const hasDescription = (feature: any) => {
        return (feature.properties?.description && feature.properties.description.trim() !== "" && feature.properties.description !== "<p><br></p>" && feature.properties.description !== "<p></p>");
    };

    /**
     * Represents a non-interactive GeoJSON layer on a map.
     *
     * This layer uses GeoJSON data and applies specific styling and configurations for rendering
     * non-interactive features. Specifically, the layer ensures that features are not clickable
     * or interactive, adjusts their appearance, and disables default event handling or interactions.
     *
     * Properties:
     * - Features without a description (determined by the `filter` function) are included.
     * - A default non-interactive style is applied, including transparency and static line properties.
     * - Label creation is managed for each feature using `createTextLabel`.
     * - Event listeners ensure features do not respond to user interactions such as clicks.
     *
     * The layer is primarily used to display map elements with no interactive behavior.
     */
    const nonInteractiveLayer = L.geoJSON(data, {
        filter: (feature) => !hasDescription(feature),
        style: (feature) => {
            const baseStyle = getStyleForFeature(feature as any);
            return {
                ...baseStyle, fillOpacity: 0, fillColor: "transparent", fill: false,
                interactive: false, weight: baseStyle.weight || 2, color: baseStyle.color || "#3388ff", opacity: 0.6,
            };
        }, onEachFeature: (feature, layer) => {
            const props = feature.properties || {};
            createTextLabel(feature, layer, props, textLabelsRef);

            (layer as any).off();
            (layer as any).options.interactive = false;

            layer.on("add", () => {
                setTimeout(() => {
                    if ((layer as any)._path) {
                        (layer as any)._path.style.pointerEvents = "none";
                        (layer as any)._path.style.cursor = "default";
                    }
                }, 100);
            });

            layer.off("click");
            layer.on("click", (e) => {
                e.originalEvent.stopPropagation();
                e.originalEvent.preventDefault();
                console.log("Non-interactive feature clicked - ignoring");
                return false;
            });
        },
    });

    /**
     * A Leaflet GeoJSON layer created to display and interact with geographic features.
     *
     * This variable initializes a GeoJSON layer with specific rendering and interaction behaviors such as
     * custom styling, filtering, and event handling. It supports features like highlighting on mouse hover,
     * dynamic popup creation, and interaction with polygon, point, and line geometries.
     *
     * Properties configured within the layer:
     * - Filtering of features based on the presence of descriptions.
     * - Style customization for features using custom logic.
     * - Creation of CircleMarker layers for point features with adaptable styles and radii.
     * - Event handling for `mouseover`, `mouseout`, and `click` events, enabling interactivity and feature-specific logic.
     *
     * Common Interaction Behavior:
     * - During mouse hover, features are visually highlighted by increasing their weight and opacity.
     * - On mouse out, the feature's style reverts to its default state.
     * - On click, the feature’s style is updated, interactions such as displaying a popup or triggering custom callbacks are performed, and the center of the feature is attempted to be calculated based on its geometry.
     *
     * Notes:
     * - The layer uses the `interactive` option to ensure individual features can be interacted with on the map.
     * - Combines style adjustments and events for both single point and polygonal features.
     *
     * Dependencies:
     * - This layer depends on functions like `hasDescription`, `getStyleForFeature`, `onPolygonSelect`, `createTextLabel`, and `onFeatureClick` for custom filtering, styling, and event handling logic.
     * - Assumes integration with Leaflet's map and layer functionalities, including `L.geoJSON`, `L.circleMarker`, and coordinate transformation methods.
     */
    const interactiveLayer = L.geoJSON(data, {
        filter: (feature) => hasDescription(feature),
        style: (feature) => {
            return getStyleForFeature(feature as any);
        }, pointToLayer: (feature, latlng) => {
            const style = getStyleForFeature(feature as any);
            const isWaypoint = feature.properties?.type === "waypoint";

            if (isWaypoint) {
                return L.circleMarker(latlng, {
                    radius: 8, className: "route-waypoint", ...style, interactive: true,
                });
            }

            return L.circleMarker(latlng, {
                radius: 6, ...style, interactive: true,
            });
        }, onEachFeature: (feature, layer) => {
            if (feature.geometry.type === "Polygon" || feature.geometry.type === "MultiPolygon" || feature.geometry.type === "LineString" || feature.geometry.type === "Point") {
                const props = feature.properties || {};

                layer.on({
                    mouseover: (e) => {
                        const targetLayer = e.target;
                        if (targetLayer.setStyle) {
                            if ((targetLayer as any)._path) {
                                (targetLayer as any)._path.style.cursor = "pointer";
                            }

                            targetLayer.setStyle({
                                weight: (props.weight || 2) + 2,
                                opacity: props.opacity || 0.4,
                                fillOpacity: Math.min((props.fillOpacity || 0.4) + 0.2, 1),
                            });
                        }
                    }, mouseout: (e) => {
                        const targetLayer = e.target;
                        interactiveLayer.resetStyle(targetLayer);

                        if ((targetLayer as any)._path) {
                            (targetLayer as any)._path.style.cursor = "pointer";
                        }
                    }, click: (e) => {
                        e.originalEvent.stopPropagation();
                        e.originalEvent.preventDefault();
                        const clickedLayer = e.target;

                        if (!hasDescription(feature)) {
                            console.warn("Click event fired on feature without description - blocking popup");

                            return false;
                        }

                        console.log("Feature with description clicked - showing popup:", feature.properties?.name);

                        if (selectedPolygon && selectedPolygon !== clickedLayer) {
                            interactiveLayer.resetStyle(selectedPolygon);
                        }

                        if (clickedLayer.setStyle) {
                            clickedLayer.setStyle({
                                color: "#FFD700",
                                weight: (props.weight || 2) + 3,
                                fillOpacity: Math.min((props.fillOpacity || 0.4) + 0.3, 1),
                            });
                        }

                        onPolygonSelect(clickedLayer);

                        let zoneCenterLatLng: L.LatLng | null = null;

                        try {
                            if (clickedLayer.getBounds && typeof clickedLayer.getBounds === "function") {
                                const bounds = clickedLayer.getBounds();
                                zoneCenterLatLng = bounds.getCenter();
                                console.log("Zone bounds center:", zoneCenterLatLng);
                            } else if (clickedLayer.getLatLng && typeof clickedLayer.getLatLng === "function") {
                                zoneCenterLatLng = clickedLayer.getLatLng();
                                console.log("Zone point location:", zoneCenterLatLng);
                            } else {
                                if (feature.geometry.type === "Polygon") {
                                    const coords = feature.geometry.coordinates[0];
                                    const latLngs = coords.map((coord: number[]) => L.latLng(coord[1], coord[0]));
                                    const bounds = L.latLngBounds(latLngs);
                                    zoneCenterLatLng = bounds.getCenter();
                                    console.log("Calculated polygon center from geometry:", zoneCenterLatLng);
                                } else if (feature.geometry.type === "Point") {
                                    const coords = feature.geometry.coordinates;
                                    zoneCenterLatLng = L.latLng(coords[1], coords[0]);
                                    console.log("Point center from geometry:", zoneCenterLatLng);
                                } else {
                                    console.warn("Could not determine zone center for geometry type:", feature.geometry.type);
                                }
                            }
                        } catch (error) {
                            console.error("Error calculating zone center:", error);
                        }

                        onFeatureClick(feature, clickedLayer, zoneCenterLatLng);
                    },
                });

                createTextLabel(feature, layer, props, textLabelsRef);
            }
        },
    });

    /**
     * Represents a grouped layer consisting of multiple sub-layers.
     * The `combinedLayer` is a Layer Group that combines both interactive
     * and non-interactive sub-layers, allowing them to be managed as a single unit.
     *
     * This object is commonly used in map-based applications to overlay multiple
     * layers on a map while retaining control over their collective visibility,
     * interaction, and other group-based operations.
     *
     * Members:
     * - `nonInteractiveLayer`: A map layer that does not respond to user interactions.
     * - `interactiveLayer`: A map layer that can respond to user interactions, such as clicks or hover events.
     *
     * This variable is particularly useful for organizing layers into logical groups
     * while maintaining independent layer configurations, if needed.
     */
    const combinedLayer = L.layerGroup([nonInteractiveLayer, interactiveLayer]);

    (combinedLayer as any).resetStyle = (layer: L.Layer) => {
        if (interactiveLayer.hasLayer(layer)) {
            interactiveLayer.resetStyle(layer);
        }
    };

    return combinedLayer as any;
}

/**
 * Creates a text label on a map layer based on the provided feature and properties.
 *
 * @param {object} feature - The GeoJSON feature object containing geometry and properties.
 * @param {L.Layer} layer - The Leaflet layer on which the text label will be added.
 * @param {object} props - The configuration properties for the text label, including appearance and behavior.
 * @param {React.MutableRefObject<L.Marker[]>} textLabelsRef - A mutable reference object for storing created text label markers.
 * @return {void}
 */
function createTextLabel(feature: any, layer: L.Layer, props: any, textLabelsRef: React.MutableRefObject<L.Marker[]>) {
    if (props.showLabel !== false && props.name && (feature.geometry.type === "Polygon" || feature.geometry.type === "MultiPolygon")) {
        try {
            let labelPosition: L.LatLng;

            if (props.useCustomPosition && props.labelLatitude && props.labelLongitude) {
                labelPosition = L.latLng(props.labelLatitude, props.labelLongitude);
            } else {
                if (feature.geometry.type === "Polygon") {
                    const coords = feature.geometry.coordinates[0];
                    labelPosition = calculatePolygonCentroid(coords);
                } else if (feature.geometry.type === "MultiPolygon") {
                    const polygons = feature.geometry.coordinates;
                    let largestArea = 0;
                    let largestPolygon = polygons[0];

                    polygons.forEach((polygon: any) => {
                        const area = calculatePolygonArea(polygon[0]);
                        if (area > largestArea) {
                            largestArea = area;
                            largestPolygon = polygon;
                        }
                    });

                    labelPosition = calculatePolygonCentroid(largestPolygon[0]);
                } else {
                    return;
                }
            }

            const labelText = props.labelText || props.name;
            const labelSize = props.labelSize || "medium";
            const labelColor = props.labelColor || "#000000";
            const minZoom = props.minZoomLabel || 19;

            /**
             * Represents a custom Leaflet divIcon used for displaying styled text labels
             * on a map. The icon is created using HTML content and specific customization
             * for size, anchor, and CSS styling.
             *
             * Properties:
             * - className: A string specifying the CSS class assigned to the icon container.
             * - html: The HTML string content used to define the appearance and content
             *   of the icon. It can include a text label and applies dynamic styles
             *   such as size and color.
             * - iconSize: An array containing [width, height] of the icon in pixels,
             *   determining its size on the map.
             * - iconAnchor: An array specifying the anchor point of the icon [horizontal, vertical],
             *   relative to its size.
             */
            const textIcon = L.divIcon({
                className: "geojson-text-label",
                html: `<div class="mapTooltip ${labelSize} admin-label" style="color: ${labelColor} !important;">${labelText}</div>`,
                iconSize: [1, 1],
                iconAnchor: [0.5, 0.5],
            });

            const textMarker = L.marker(labelPosition, {
                icon: textIcon, interactive: false, zIndexOffset: 1000,
            });

            (textMarker as any)._adminSettings = {
                minZoom: minZoom, showLabel: props.showLabel, useCustomPosition: props.useCustomPosition,
            };

            textLabelsRef.current.push(textMarker);
            (layer as any)._textLabel = textMarker;
        } catch (error) {
            console.warn(`Failed to create text label for feature: ${props.name}`, error);
        }
    }
}

/**
 * Calculates the centroid of a polygon represented by an array of coordinates.
 * The polygon is assumed to be closed, where the last point is the same as the first point.
 *
 * @param {number[][]} coordinates - An array of [x, y] coordinate pairs representing the polygon vertices.
 *                                    The array should include the closing coordinate (i.e., the first point repeated at the end).
 * @return {L.LatLng} The centroid of the polygon represented as an L.LatLng object, where the latitude is the Y coordinate and longitude is the X coordinate.
 */
export function calculatePolygonCentroid(coordinates: number[][]): L.LatLng {
    let x = 0;
    let y = 0;
    let area = 0;

    const n = coordinates.length - 1;

    for (let i = 0; i < n; i++) {
        const xi = coordinates[i][0];
        const yi = coordinates[i][1];
        const xi1 = coordinates[i + 1][0];
        const yi1 = coordinates[i + 1][1];

        const a = xi * yi1 - xi1 * yi;
        area += a;
        x += (xi + xi1) * a;
        y += (yi + yi1) * a;
    }

    area = area / 2;
    const centroidX = x / (6 * area);
    const centroidY = y / (6 * area);

    return L.latLng(centroidY, centroidX);
}

/**
 * Calculates the area of a polygon using the Shoelace formula.
 *
 * @param {number[][]} coordinates - An array of coordinate pairs representing the vertices of the polygon in order. Each vertex is an array with two numbers: [x, y].
 * @return {number} The calculated area of the polygon.
 */
export function calculatePolygonArea(coordinates: number[][]): number {
    let area = 0;
    const n = coordinates.length - 1;

    for (let i = 0; i < n; i++) {
        const xi = coordinates[i][0];
        const yi = coordinates[i][1];
        const xi1 = coordinates[i + 1][0];
        const yi1 = coordinates[i + 1][1];

        area += xi * yi1 - xi1 * yi;
    }

    return Math.abs(area) / 2;
}
