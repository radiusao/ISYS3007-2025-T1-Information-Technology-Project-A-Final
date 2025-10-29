/**
 * Map component that renders an interactive Leaflet map with static and dynamic markers,
 * overlays, and user geolocation/orientation features.
 *
 * Features:
 * - Loads and registers custom SVG and image icons for markers.
 * - Displays static and dynamic markers, including user location and orientation.
 * - Supports overlay layers and toggling between them.
 * - Handles marker highlighting and focusing based on a marker ID (e.g., from URL).
 * - Integrates a loading screen while map and markers are initializing.
 * - Uses device orientation and geolocation APIs to update user marker.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {string} [props.markerIdToFocus] - Optional marker ID to focus and highlight on map load.
 * @returns {JSX.Element} The rendered map component.
 *
 * @author Moss @mossy-isme
 * @author Musa @KingMoses252
 * @author Mazine @Mazine
 * @author Radius @raditya_miardana
 * @since 8/6/2025
 */

import * as L from "leaflet";
import {DomEvent} from "leaflet";
import "leaflet-fullscreen";
import "leaflet/dist/leaflet.css";
import "leaflet-rotatedmarker";
import {useCallback, useEffect, useRef, useState} from "react";
import * as mapMarkers from "./mapMarkers.ts";
import {createDynamicMarker, CustomMarker} from "./mapMarkers.ts";
import * as mapUtils from "./mapUtils.tsx";
import {waitForAllLoadables} from "./mapLoadUtils.ts";
import {overlayMapBig} from "./mapOverlays.ts";
import {setupGeolocationTracking, setupMapEventHandlers, setupResizeHandlers,} from "./mapEventHandlers.ts";
import {createGeoJSONLayer} from "./mapGeoJSONUtils.ts";
import {findMarkerByTenantName} from "./mapSearch.ts";
import {FeatureDetailPopupContent, TenantDetailPopupContent,} from "./mapPopupComponents.tsx";
import {convertZoneToMaker, shouldShowMakerPopup,} from "./mapMakerDataUtils.ts";
import {Maker, useFetchMakers} from "./useFetchMakers.ts";
import {useGeoJSON} from "../../utils/useGeoJSON";
import LoadingScreen from "../ui/LoadingScreen.tsx";
import MarkerHighlightOverlay from "./MarkerHighlightOverlay.tsx";
import "./MapDetailPopup.css";
import {createPortal} from "react-dom";

/**
 * Represents the properties for a map component.
 *
 * This type is used to define the configurable options when rendering a map.
 * It supports specifying which marker should be focused when the map is displayed.
 *
 * Properties:
 * - `markerIdToFocus` (optional): A string representing the identifier of a specific marker to focus on.
 */
type MapProps = {
    markerIdToFocus?: string;
};

/**
 * Renders a map component, managing various map-related interactions, such as displaying markers,
 * handling feature details, and managing highlights on user interactions.
 *
 * @param {Object} props - The properties object for the Map component.
 * @param {string|null} props.markerIdToFocus - The ID of a specific marker to focus on. If provided, the map will adjust its view to highlight the specified marker.
 * @returns {JSX.Element} The rendered map component encapsulating all map-related functionality and interactions.
 */
function Map({markerIdToFocus}: MapProps) {
    const mapRef = useRef<L.Map | null>(null);
    const mapDivRef = useRef<HTMLDivElement | null>(null);
    const detailPopupShellRef = useRef<HTMLDivElement>(null);
    const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
    const textLabelsRef = useRef<L.Marker[]>([]);
    const hasFocusedMarker = useRef(false);

    const {geoJsonData, isLoading: isLoadingGeoJSON} = useGeoJSON();
    const {makers, isLoadingFetch, error} = useFetchMakers();

    const {
        highlightLatLng, showHighlight, lastHighlightedMarkerId, highlightMarker, clearHighlight,
    } = mapUtils.useMarkerHighlighting(mapRef);

    const [isLoadingMap, setIsLoading] = useState(true);
    const [isLoadingDynamicMarkers, setIsLoadingDynamicMarkers] = useState(true);
    const [isDetailPopupOpen, setIsDetailPopup] = useState(false);
    const [selectedTenantForDetail, setSelectedTenantForDetail] = useState<Maker | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    const [isMapFullscreen, setIsMapFullscreen] = useState(false);
    const [selectedPolygon, setSelectedPolygon] = useState<L.Layer | null>(null);
    const [selectedFeature, setSelectedFeature] = useState<any>(null);
    const [isFeatureDetailOpen, setIsFeatureDetailOpen] = useState(false);

    if (error) {
        console.log(error);
    }

    /**
     * Handles the "View Details" click event for a specific tenant, centering the map on the tenant's location
     * and displaying additional details in a popup if applicable. Ensures the map is panned appropriately
     * based on the current screen size and layout.
     *
     * @callback
     *
     * @param {string} tenantIdentifier - A unique identifier for the tenant which could be their ID, website,
     *     or name. Used to locate the tenant data from the list of markers.
     * @param {number} lat - The latitude of the tenant's location.
     * @param {number} lng - The longitude of the tenant's location.
     *
     * @throws Will log a warning message if tenant data is not found for the provided identifier.
     *
     * @remarks
     * - If no tenant data is found, it resets the detail popup and selected tenant state.
     * - If the tenant data lacks both description and website, and is not marked as a venue,
     *   it logs a message indicating no relevant content to display.
     * - Adjusts map centering and panning to ensure the popup is visible, with specific offsets
     *   applied for desktop and non-desktop layouts.
     * - Ensures immutability and reusability with useCallback by relying on dependencies like
     *   `makers`, `mapRef`, and `isMapFullscreen`.
     */
    const handleViewDetailsClick = useCallback((tenantIdentifier: string, lat: number, lng: number) => {
        if (!mapRef.current || !makers) return;

        const tenantData = makers.find((maker) => maker.id === tenantIdentifier || maker.website === tenantIdentifier || maker.tenantName === tenantIdentifier);

        if (tenantData) {
            const hasDescription = tenantData.description && tenantData.description.trim() !== "" && tenantData.description !== "<p><br></p>" && tenantData.description !== "<p></p>";

            const hasContact = tenantData.website && tenantData.website.trim() !== "" && tenantData.website !== "#";

            if (!hasDescription && !hasContact && !tenantData.isVenue) {
                console.log(`No content to display for ${tenantData.tenantName}`);
                return;
            }

            const markerLatLng = L.latLng(lat, lng);
            setSelectedTenantForDetail(tenantData);
            setIsDetailPopup(true);
            setIsLoadingDetail(false);

            const map = mapRef.current;
            const mapSize = map.getSize();
            const effectiveMapWidth = isMapFullscreen ? window.innerWidth : mapSize.x;
            const effectiveMapHeight = isMapFullscreen ? window.innerHeight : mapSize.y;
            const isDesktopLayout = window.innerWidth >= 1024;

            let panOffsetX = 0;
            let panOffsetY = 0;

            if (isDesktopLayout) {
                panOffsetX = effectiveMapWidth * 0.2;
            } else {
                panOffsetY = effectiveMapHeight * 0.2;
            }

            map.panTo(markerLatLng, {animate: false});
            map.panBy(new L.Point(panOffsetX, panOffsetY), {animate: true});
        } else {
            console.warn(`Tenant data for identifier ${tenantIdentifier} not found.`);
            setIsDetailPopup(false);
            setSelectedTenantForDetail(null);
        }
    }, [makers, mapRef, isMapFullscreen]);

    /**
     * Handles the closure of the feature detail view and resets associated states and map interactions.
     *
     * This callback performs the following actions:
     * - Closes the feature detail view by setting the `isFeatureDetailOpen` state to false.
     * - Resets the selected feature by setting `selectedFeature` to null.
     * - If there is a selected polygon, its style is reset using the GeoJSON layer reference, and the selection is cleared.
     * - Removes any visual highlights using the `clearHighlight` function.
     * - Adjusts the map's camera position to a default state after closing the detail view:
     *   - Determines the map size or fullscreen state to calculate effective dimensions.
     *   - Based on the screen layout (desktop or non-desktop), calculates appropriate panning offsets.
     *   - Pans the map accordingly with an animation to provide visual feedback.
     * - Logs a message for debugging purposes to indicate the reset of the camera position.
     *
     * Dependencies:
     * - `selectedPolygon`: Represents the currently selected polygon to be reset.
     * - `clearHighlight`: A function to remove any visual highlights on the map.
     * - `isMapFullscreen`: Boolean flag indicating if the map is in fullscreen mode.
     * - `geoJsonLayerRef`: A reference to the GeoJSON layer used for manipulating polygon styles.
     * - `mapRef`: A reference to the map instance for invoking panning operations.
     *
     * Dependencies and side-effects are tightly managed within this callback to ensure state consistency and proper interaction with the map.
     */
    const handleCloseFeatureDetail = useCallback(() => {
        setIsFeatureDetailOpen(false);
        setSelectedFeature(null);

        if (selectedPolygon && geoJsonLayerRef.current) {
            geoJsonLayerRef.current.resetStyle(selectedPolygon);
            setSelectedPolygon(null);
        }

        clearHighlight();

        if (mapRef.current) {
            const map = mapRef.current;
            const mapSize = map.getSize();
            const effectiveMapWidth = isMapFullscreen ? window.innerWidth : mapSize.x;
            const effectiveMapHeight = isMapFullscreen ? window.innerHeight : mapSize.y;
            const isDesktopLayout = window.innerWidth >= 1024;

            let panOffsetX = 0;
            let panOffsetY = 0;

            if (isDesktopLayout) {
                panOffsetX = -effectiveMapWidth * 0.2;
            } else {
                panOffsetY = -effectiveMapHeight * 0.2;
            }

            map.panBy(new L.Point(panOffsetX, panOffsetY), {animate: true});
            console.log("Reset camera position after closing zone popup");
        }
    }, [selectedPolygon, clearHighlight, isMapFullscreen]);

    /**
     * Handles the panning of the map's camera based on the provided layer and adjusts
     * the panning behavior depending on the map layout (fullscreen vs non-fullscreen)
     * and device type (desktop vs non-desktop).
     *
     * @function
     * @param {Object} _layer - The map layer to be used for determining the zone's center
     *                          location. It is expected to have a `getBounds()` method
     *                          which returns the bounds of the layer.
     * @returns {void} This function does not return a value. It modifies the map's view
     *                 by panning to the calculated offset or center point.
     * @remarks
     * - The function adjusts the panning behavior based on whether the map is in fullscreen mode
     *   or standard mode by calculating the effective width and height of the map.
     * - For desktop layouts, horizontal (X-axis) offset is applied, whereas for other layouts,
     *   vertical (Y-axis) offset is applied.
     * - If the passed layer has a valid center position determined via `getBounds()`, the view
     *   is panned to that point and further offset by the calculated pan offset.
     * - If no valid layer or center position exists, the view is simply panned by the calculated offset.
     * @dependencies
     * - This function makes use of the `useCallback` hook for memoization, which requires
     *   `isMapFullscreen` as a dependency.
     * - Utilizes the Leaflet library for map manipulation, specifically the `L.LatLng` and `L.Point`
     *   classes.
     */
    const handleZoneCameraPanning = useCallback((_layer: any) => {
        if (!mapRef.current) return;

        const map = mapRef.current;
        const mapSize = map.getSize();
        const effectiveMapWidth = isMapFullscreen ? window.innerWidth : mapSize.x;
        const effectiveMapHeight = isMapFullscreen ? window.innerHeight : mapSize.y;
        const isDesktopLayout = window.innerWidth >= 1024;

        let panOffsetX = 0;
        let panOffsetY = 0;

        if (isDesktopLayout) {
            panOffsetX = effectiveMapWidth * 0.2;
        } else {
            panOffsetY = effectiveMapHeight * 0.2;
        }

        let zoneCenterLatLng: L.LatLng | null = null;
        if (_layer && typeof (_layer as any).getBounds === "function") {
            const bounds = (_layer as any).getBounds();
            zoneCenterLatLng = bounds.getCenter();
        }

        if (zoneCenterLatLng) {
            map.panTo(zoneCenterLatLng, {animate: false});
            map.panBy(new L.Point(panOffsetX, panOffsetY), {animate: true});
        } else {
            map.panBy(new L.Point(panOffsetX, panOffsetY), {animate: true});
        }
    }, [isMapFullscreen]);

    /**
     * A callback function that handles closing the detail popup on the map and performs associated actions.
     *
     * Key functionalities:
     * - Determines the type of popup (zone popup or tenant-related popup) based on the selected tenant detail.
     * - Identifies the original geographical location (`originalLatLng`) based on the tenant details or map layers.
     * - Closes the detail popup by updating the state and cleaning up any highlighted or selected entities on the map.
     * - If a specific location (`originalLatLng`) is identified, pans the map to that location.
     * - If no specific location is identified, adjusts the map view with an offset based on the viewport and layout (desktop or mobile).
     *
     * Dependencies:
     * - `mapRef`: Reference to the Leaflet map instance.
     * - `selectedTenantForDetail`: Details of the currently selected tenant for which the popup is displayed.
     * - `mapMarkers`: Groups of static and dynamic markers on the map for tenant locations.
     * - `geoJsonLayerRef`: Reference to the GeoJSON layer on the map for zone-related data.
     * - `setIsDetailPopup`, `setSelectedTenantForDetail`, `clearHighlight`, `setSelectedPolygon`: State setter functions for updating map-related states.
     * - `isMapFullscreen`: A boolean indicating whether the map is displayed in fullscreen mode.
     * - `selectedPolygon`: The currently highlighted polygon on the map, if any.
     * - `makers`: A list of marker objects used for map features.
     */
    const handleCloseDetailPopup = useCallback(() => {
        if (!mapRef.current) return;

        const map = mapRef.current;
        let originalLatLng: L.LatLng | null = null;

        const isZonePopup = selectedTenantForDetail?.id?.startsWith("zone-");

        if (!isZonePopup && selectedTenantForDetail && selectedTenantForDetail.mapMarker?.id) {
            const marker = findMarkerByTenantName(selectedTenantForDetail.tenantName, {
                staticMarkerGroup: mapMarkers.staticMarkerGroup, dynamicMarkerGroup: mapMarkers.dynamicMarkerGroup,
            }, makers || []);
            if (marker) {
                originalLatLng = (marker as L.Marker).getLatLng();
            }
        } else if (isZonePopup) {
            if (geoJsonLayerRef.current && selectedTenantForDetail?.tenantName) {
                geoJsonLayerRef.current.eachLayer((layer: any) => {
                    const feature = layer.feature;
                    if (feature && feature.properties?.name === selectedTenantForDetail.tenantName) {
                        if (typeof layer.getBounds === "function") {
                            originalLatLng = layer.getBounds().getCenter();
                        }
                    }
                });
            }
        }

        setIsDetailPopup(false);
        setSelectedTenantForDetail(null);
        clearHighlight();

        if (isZonePopup && selectedPolygon && geoJsonLayerRef.current) {
            geoJsonLayerRef.current.resetStyle(selectedPolygon);
            setSelectedPolygon(null);
        }


        if (originalLatLng) {
            map.panTo(originalLatLng, {animate: true});
        } else {
            const mapSize = map.getSize();
            const effectiveMapWidth = isMapFullscreen ? window.innerWidth : mapSize.x;
            const effectiveMapHeight = isMapFullscreen ? window.innerHeight : mapSize.y;
            const isDesktopLayout = window.innerWidth >= 1024;

            let panOffsetX = 0;
            let panOffsetY = 0;

            if (isDesktopLayout) {
                panOffsetX = effectiveMapWidth * 0.2;
            } else {
                panOffsetY = effectiveMapHeight * 0.2;
            }
            map.panBy(new L.Point(-panOffsetX, -panOffsetY), {animate: true});
        }
    }, [mapRef, selectedTenantForDetail, isMapFullscreen, makers, clearHighlight, selectedPolygon,]);

    /**
     * This function serves as a callback to check and highlight static markers on a map.
     * It ensures that the necessary markers are available and uses specific utilities
     * to verify and highlight the targeted marker.
     *
     * Dependencies:
     * - Utilizes `findMarkerByTenantName` to locate a marker by tenant name within the provided groups.
     * - Leverages `mapUtils.checkAndHighlightMarker` to perform actions on the marker specified by `markerIdToFocus`.
     *
     * Key Actions:
     * - Checks if `makers` are available, returning false if absent.
     * - Defines a helper function internally to locate a specific marker by tenant name within
     *   the static and dynamic marker groups provided in `mapMarkers`.
     * - Calls the `checkAndHighlightMarker` utility function to manage the marker highlighting process.
     *
     * React Dependencies:
     * - The function is memoized with `useCallback` and will only re-compute when
     *   `markerIdToFocus`, `makers`, `highlightMarker`, or `lastHighlightedMarkerId` change.
     *
     * @function checkStaticMarkers
     * @returns {boolean} Returns false if markers are unavailable or the result of the marker check-and-highlight operation.
     */
    const checkStaticMarkers = useCallback(() => {
        if (!makers) return false;

        const findMarkerWrapper = (tenantName: string) => {
            return findMarkerByTenantName(tenantName, {
                staticMarkerGroup: mapMarkers.staticMarkerGroup, dynamicMarkerGroup: mapMarkers.dynamicMarkerGroup,
            }, makers);
        };

        return mapUtils.checkAndHighlightMarker(markerIdToFocus, mapRef, findMarkerWrapper, highlightMarker, lastHighlightedMarkerId);
    }, [markerIdToFocus, makers, highlightMarker, lastHighlightedMarkerId]);

    useEffect(() => {
        return setupResizeHandlers(isMapFullscreen, mapRef);
    }, [isMapFullscreen]);

    useEffect(() => {
        if (!makers || makers.length === 0) {
            setIsLoadingDynamicMarkers(false);
            return;
        }
        setIsLoadingDynamicMarkers(true);

        (async () => {
            const uniqueIcons = makers
                .filter((maker) => maker.mapMarker?.active)
                .map((maker) => ({
                    key: maker.mapMarker!.icon as string,
                    url: maker.mapMarker?.iconUrl || `/src/assets/icons/${maker.mapMarker!.icon}.svg`,
                }))
                .filter((icon, index, self) => index === self.findIndex((i) => i.key === icon.key));

            await Promise.all(uniqueIcons.map(async ({key, url}) => {
                if (!mapMarkers.icons[key]) {
                    if (url.endsWith(".svg")) {
                        await mapMarkers.registerSvgIconFromUrl(key, url);
                    } else {
                        mapMarkers.registerDynamicIcon(key, url);
                    }
                }
            }));

            mapMarkers.dynamicMarkerGroup.clearLayers();
            makers.forEach((maker) => {
                if (maker.mapMarker?.active) {
                    try {
                        const m = createDynamicMarker(maker, handleViewDetailsClick);
                        if (m) mapMarkers.dynamicMarkerGroup.addLayer(m);
                    } catch (err) {
                        console.error(`Error creating marker for ${maker.tenantName}:`, err);
                    }
                }
            });

            setIsLoadingDynamicMarkers(false);
        })();
    }, [makers, handleViewDetailsClick]);

    useEffect(() => {
        if (isLoadingDynamicMarkers || isLoadingGeoJSON) return;
        if (!mapDivRef.current) return;
        if (mapRef.current) return;

        /**
         * Initializes the map and its associated components.
         *
         * This asynchronous function handles the setup of the map, its layers, markers,
         * event handlers, and additional UI elements. It configures the map properties
         * such as center, zoom levels, and controls, as well as registers marker icons
         * and loads GeoJSON data if available. The function ensures tooltips and labels
         * are properly displayed based on the current zoom level and sets up dynamic
         * interactions for polygons on the map.
         *
         * Key functionalities:
         * - Creates and configures the Leaflet map instance.
         * - Adds base layer, overlays, and marker layers to the map.
         * - Registers and sets up marker icons (static, dynamic, and fallback icons).
         * - Handles events for map interactions such as fullscreen toggle and polygon selection.
         * - Loads and visualizes GeoJSON data, including handling feature clicks and side popup interactions.
         * - Dynamically adjusts marker styles, overlay visibility, and tooltips based on the zoom level.
         * - Ensures all map elements are fully loaded before completing initialization.
         * - Logs errors if the map initialization fails.
         */
        const init = async () => {
            try {
                let map = L.map("map", {
                    center: [-28.635874926098, 153.5538197159336],
                    zoom: 20,
                    minZoom: 18,
                    maxZoom: 21,
                    zoomControl: true,
                    fullscreenControl: true,
                });

                mapRef.current = map;

                setupMapEventHandlers(map, {
                    isMapFullscreen, setIsMapFullscreen, overlaySelected: true, minZoom: 20, markerGroups: {
                        staticMarkerGroup: mapMarkers.staticMarkerGroup,
                        dynamicMarkerGroup: mapMarkers.dynamicMarkerGroup,
                        userMarker: mapMarkers.userMarker,
                    }, textLabelsRef: textLabelsRef, scaleMarkersBasedOnZoom: (currentZoom: number) => {
                        mapUtils.scaleMarkersBasedOnZoom(currentZoom, {
                            staticMarkerGroup: mapMarkers.staticMarkerGroup,
                            dynamicMarkerGroup: mapMarkers.dynamicMarkerGroup,
                            userMarker: mapMarkers.userMarker,
                        });

                        mapUtils.updateOverlayVisibility(map, true, 19, {
                            staticMarkerGroup: mapMarkers.staticMarkerGroup,
                            dynamicMarkerGroup: mapMarkers.dynamicMarkerGroup,
                        }, textLabelsRef.current);
                    },
                });

                let baseMap = L.tileLayer("https://tile.openstreetmap.bzh/ca/{z}/{x}/{y}.png", {
                    minNativeZoom: 0,
                    maxNativeZoom: 19,
                    maxZoom: 21,
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Tiles courtesy of <a href="https://www.openstreetmap.cat" target="_blank">Breton OpenStreetMap Team</a>',
                    errorTileUrl: "/src/assets/fallbackTile.png",
                });

                await mapMarkers.registerBuiltinIcons();
                console.log("Icons registered:", mapMarkers.debugAvailableIcons());

                if (!mapMarkers.getMarkerIcon("fallback")) {
                    console.warn("Fallback icon missing - creating default");
                    mapMarkers.registerDynamicIcon("fallback", "/src/assets/icons/fallback.svg");
                }

                mapMarkers.staticMarkerGroup.clearLayers();
                mapMarkers.STATIC_MARKERS.forEach(({coords, key, label, tooltipSize, tooltipDir}) => {
                    const m = new CustomMarker(coords, {
                        icon: mapMarkers.getMarkerIcon(key),
                        alt: label,
                        markerId: label.toLowerCase(),
                        interactive: false,
                    });

                    m.bindTooltip(label, mapUtils.tooltipOptionsGenerator(tooltipSize, tooltipDir));
                    mapMarkers.staticMarkerGroup.addLayer(m);
                });

                baseMap.addTo(mapRef.current);
                overlayMapBig.addTo(mapRef.current);
                mapMarkers.staticMarkerGroup.addTo(mapRef.current);
                mapMarkers.dynamicMarkerGroup.addTo(mapRef.current);

                if (geoJsonData && geoJsonData.features.length > 0) {
                    try {
                        const geoLayer = createGeoJSONLayer(mapRef.current, geoJsonData, {
                            onFeatureClick: (feature, _layer) => {
                                console.log("Zone clicked:", feature.properties?.name);

                                if (shouldShowMakerPopup(feature)) {
                                    const zoneMakerData = convertZoneToMaker(feature);

                                    if (zoneMakerData) {
                                        console.log("Zone has maker page - showing side popup");

                                        setSelectedTenantForDetail(zoneMakerData);
                                        setIsDetailPopup(true);
                                        setIsLoadingDetail(false);

                                        setSelectedFeature(null);
                                        setIsFeatureDetailOpen(false);

                                        setSelectedPolygon(_layer);

                                        handleZoneCameraPanning(_layer);
                                        console.log("Opened zone maker page in side popup");
                                        return;
                                    }
                                }

                                console.log("Zone without maker page - showing basic feature popup");

                                setSelectedTenantForDetail(null);
                                setIsDetailPopup(false);

                                setSelectedFeature(feature);
                                setIsFeatureDetailOpen(true);
                                setSelectedPolygon(_layer);

                                handleZoneCameraPanning(_layer);
                            }, onPolygonSelect: setSelectedPolygon, selectedPolygon, textLabelsRef,
                        });
                        geoLayer.addTo(mapRef.current);
                        geoJsonLayerRef.current = geoLayer;
                        console.log(`Added ${geoJsonData.features.length} GeoJSON features to map`);
                    } catch (error) {
                        console.error("Error adding GeoJSON layer:", error);
                    }
                }

                mapMarkers.userMarker.addTo(mapRef.current);

                const minZoom = 20;
                if (map.getZoom() >= minZoom) {
                    mapUtils.setTooltips(mapMarkers.staticMarkerGroup, true);
                    mapUtils.setTooltips(mapMarkers.dynamicMarkerGroup, true);

                    if (map.getZoom() >= 19) {
                        textLabelsRef.current.forEach((label) => {
                            const adminSettings = (label as any)._adminSettings;
                            const shouldShow = adminSettings?.showLabel !== false && map.getZoom() >= (adminSettings?.minZoom || 19);

                            if (shouldShow && !map.hasLayer(label)) {
                                label.addTo(map);
                            }
                        });
                    }
                }

                await waitForAllLoadables([baseMap, overlayMapBig], [mapMarkers.userMarker, ...(mapMarkers.staticMarkerGroup
                    .getLayers()
                    .filter((m: any) => m instanceof L.Marker) as L.Marker[]), ...(mapMarkers.dynamicMarkerGroup
                    .getLayers()
                    .filter((m: any) => m instanceof L.Marker) as L.Marker[]),]).then(() => {
                });

                setIsLoading(false);

                return setupGeolocationTracking(mapMarkers.userMarker, mapRef?.current, {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0,
                });

            } catch (error) {
                console.error("Map initialization failed:", error);
                setIsLoading(false);
            }
        };

        let geoCleanup: (() => void) | undefined;

        init().then((cleanup) => {
            geoCleanup = cleanup;
        });

        const orientationState = {
            orientationDetected: false,
            lastAngle: 0,
            lastUpdateTime: 0,
            currentTime: Date.now(),
            rotationAngle: 0,
        };

        /**
         * Handles the device orientation event and updates the map markers and orientation state
         * based on the device's current orientation.
         *
         * @param {DeviceOrientationEvent} event - The device orientation event containing
         * the current orientation data of the device.
         */
        const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
            mapUtils.handleOrientation(event, mapMarkers, orientationState);
        };

        /**
         * A timeout variable that triggers an execution of a fallback process for setting a user marker icon
         * if no device orientation is detected within one second.
         *
         * The fallback process will check if an appropriate fallback icon is available by using the mapMarkers
         * interface. If a fallback icon is present, it sets this icon for the user marker. If no fallback icon
         * is available, an error is logged to the console.
         */
        const noDeviceOrientation = setTimeout(() => {
            if (!orientationState.orientationDetected) {
                const fallbackIcon = mapMarkers.getMarkerIcon("fallback");
                if (fallbackIcon) {
                    mapMarkers.userMarker.setIcon(fallbackIcon);
                } else {
                    console.error("Fallback icon is undefined!");
                }
            }
        }, 1000);

        window.addEventListener("deviceorientationabsolute", handleDeviceOrientation, true);

        return () => {
            geoCleanup?.();
            clearHighlight();
            window.removeEventListener("deviceorientationabsolute", handleDeviceOrientation, true);
            clearTimeout(noDeviceOrientation);

            if (geoJsonLayerRef.current && mapRef.current) {
                mapRef.current.removeLayer(geoJsonLayerRef.current);
                geoJsonLayerRef.current = null;
            }

            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }

            setSelectedPolygon(null);
        };
    }, [isLoadingDynamicMarkers, geoJsonData, isLoadingGeoJSON]);

    useEffect(() => {
        const popupElement = detailPopupShellRef.current;
        const featureDetailElement = document.querySelector(".map-detail-popup.open") as HTMLElement;

        if (isDetailPopupOpen && isMapFullscreen && popupElement) {
            DomEvent.disableScrollPropagation(popupElement);
            DomEvent.disableClickPropagation(popupElement);
        }

        if (isFeatureDetailOpen && isMapFullscreen && featureDetailElement) {
            DomEvent.disableScrollPropagation(featureDetailElement);
            DomEvent.disableClickPropagation(featureDetailElement);
        }
    }, [isDetailPopupOpen, isMapFullscreen, isFeatureDetailOpen]);

    /**
     * A React JSX variable that defines the structure of the detail popup shell.
     * The detail popup shell is styled dynamically and conditionally based on
     * the screen width and state of the detail popup.
     *
     * This component includes:
     * - A reference for DOM manipulation.
     * - A className that updates based on the device type (desktop/mobile) and the popup state (open/closed).
     * - A fixed z-index for rendering priority.
     * - A child component, `TenantDetailPopupContent`, which displays the detailed content inside the popup.
     *
     * Props passed to `TenantDetailPopupContent`:
     * - isLoadingDetail: Flag indicating whether tenant detail data is being loaded.
     * - selectedTenantForDetail: Data related to the tenant selected for detail display.
     * - onClose: Callback function triggered when the popup is closed.
     */
    const detailPopupShell = (<div
        ref={detailPopupShellRef}
        className={`map-detail-popup ${window.innerWidth >= 1024 ? "desktop" : "mobile"} ${isDetailPopupOpen ? "open" : ""}`}
        style={{zIndex: 1002}}
    >
        <TenantDetailPopupContent
            isLoadingDetail={isLoadingDetail}
            selectedTenantForDetail={selectedTenantForDetail}
            onClose={handleCloseDetailPopup}
        />
    </div>);

    /**
     * Represents the feature detail panel rendered on the map as a popup.
     *
     * The panel displays detailed information about a selected feature on the map.
     * It conditionally applies styles and CSS classes based on the current window width and
     * the state determining whether the panel is open or not.
     *
     * Classes:
     * - "desktop": Applied if the window width is greater than or equal to 1024.
     * - "mobile": Applied if the window width is less than 1024.
     * - "open": Applied when the feature detail panel is opened.
     *
     * Content:
     * - Contains the `FeatureDetailPopupContent` component, which displays specific details of the
     *   selected feature.
     *
     * Props passed to the `FeatureDetailPopupContent` component:
     * - `selectedFeature`: The currently selected feature whose details will be displayed.
     * - `onClose`: Callback function invoked to handle the closing action of the feature detail panel.
     *
     * Style:
     * - Inline style is applied with a fixed `zIndex` of 1002 to ensure correct stacking order.
     */
    const featureDetailPanel = (<div
        className={`map-detail-popup ${window.innerWidth >= 1024 ? "desktop" : "mobile"} ${isFeatureDetailOpen ? "open" : ""}`}
        style={{zIndex: 1002}}
    >
        <FeatureDetailPopupContent
            selectedFeature={selectedFeature}
            onClose={handleCloseFeatureDetail}
        />
    </div>);

    return (<div style={{position: "relative", height: "100%", width: "100%"}}>
        <LoadingScreen
            loading={isLoadingMap || isLoadingFetch || isLoadingDynamicMarkers || isLoadingGeoJSON}
            loadingText="Loading map..."
            completedText="Map loaded"
            imageSrc="/src/assets/logo.png"
            imageAlt="The Farm Logo"
            showLogoPhase={true}
            onComplete={() => {
                checkStaticMarkers();
                hasFocusedMarker.current = true;
            }}
        />

        <MarkerHighlightOverlay
            map={mapRef.current}
            latLng={highlightLatLng}
            show={showHighlight}
            zIndex={599}
        />

        {}
        {isDetailPopupOpen && (isMapFullscreen && mapRef.current?.getContainer() ? createPortal(detailPopupShell, mapRef.current.getContainer()) : detailPopupShell)}

        {}
        {isFeatureDetailOpen && (isMapFullscreen && mapRef.current?.getContainer() ? createPortal(featureDetailPanel, mapRef.current.getContainer()) : featureDetailPanel)}

        <div
            ref={mapDivRef}
            id="map"
            style={{
                height: "100%",
                width: "100%",
                filter: isLoadingMap || isLoadingFetch || isLoadingDynamicMarkers ? "blur(2px)" : "none",
                transition: "filter 1s ease",
                zIndex: 1,
                position: "relative",
            }}
        ></div>
    </div>);
}

export default Map;
