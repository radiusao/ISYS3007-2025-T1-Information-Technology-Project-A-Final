/**
 * A React component that renders an interactive Leaflet map for picking a location.
 *
 * The map displays a draggable marker at the specified latitude and longitude, using a custom icon.
 * Users can drag the marker or click on the map to update the marker's position, triggering the `onChange` callback.
 * The component supports dynamic icon loading and scaling, including SVGs, and overlays additional map layers.
 *
 * @param lat - The initial latitude for the marker and map center.
 * @param lng - The initial longitude for the marker and map center.
 * @param icon - The name of the marker icon to use. Supports dynamic loading and scaling.
 * @param onChange - Callback function called with new latitude and longitude when the marker is moved.
 * @param mapId - Optional HTML id for the map container. Defaults to "map-picker".
 * @param visible - Optional flag to control map visibility and mounting. Defaults to true.
 *
 * @remarks
 * - The map and marker are only initialized when `visible` is true.
 * - The marker icon is dynamically loaded and cached for performance.
 * - The map overlays and tile layers are configured for OpenStreetMap and custom overlays.
 * - The component cleans up map and marker instances on unmount or when `visible` becomes false.
 *
 * @example
 * ```tsx
 * <MapPicker
 *   lat={-37.8136}
 *   lng={144.9631}
 *   icon="tractor"
 *   onChange={(lat, lng) => console.log(lat, lng)}
 * />
 * ```
 *
 * @author Moss (mossy-isme)
 * @since 27/5/2025
 *
 */
import {useEffect, useRef} from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import {overlayMapBig} from "../map/mapOverlays";
import * as mapMarkers from "../map/mapMarkers";
import * as mapUtils from "../map/mapUtils.tsx";

/**
 * Props for the MapPicker component.
 *
 * @property lat - The latitude coordinate to display or select on the map.
 * @property lng - The longitude coordinate to display or select on the map.
 * @property icon - The URL or identifier for the marker icon to use on the map.
 * @property onChange - Callback function invoked when the map location changes, receiving the new latitude and longitude.
 * @property mapId - (Optional) An identifier for the map instance, useful for distinguishing between multiple maps.
 * @property visible - (Optional) Controls the visibility of the map picker component.
 */
interface MapPickerProps {
    lat: number;
    lng: number;
    icon: string;
    onChange: (lat: number, lng: number) => void;
    mapId?: string;
    visible?: boolean;
}

/**
 * Retrieves a Leaflet icon (`L.Icon`) for the given icon name, ensuring correct scaling for SVG icons.
 *
 * - Checks the global icon registry for a cached icon.
 * - If not found, dynamically loads the icon using its URL.
 * - For SVG icons, fetches and applies the correct size; defaults to [64, 64] if size cannot be determined.
 * - For non-SVG icons, uses a default size of [64, 64].
 * - Caches the loaded icon in the global registry for future use.
 * - Falls back to a default marker icon if the icon name is invalid or loading fails.
 *
 * @param iconName - The name of the icon to retrieve.
 * @returns A promise that resolves to a `L.Icon` instance, scaled appropriately.
 */
async function getEnsuredScaledIcon(iconName: string): Promise<L.Icon> {
    if (!iconName) return mapMarkers.getMarkerIcon("fallback");

    // Check if the icon is already cached
    if (mapMarkers.icons[iconName]) {
        return mapMarkers.icons[iconName];
    }

    // If the icon is not cached, try to load it dynamically
    const iconUrl = mapUtils.getBuiltinIconUrl(iconName);
    if (!iconUrl) {
        console.warn(
            `MapPicker: No URL for icon name: ${iconName}, using fallback.`
        );
        return mapMarkers.getMarkerIcon("fallback");
    }

    // If the icon URL is not found, use the fallback icon
    try {
        let finalIcon: L.Icon;
        // If the icon is an SVG, fetch its size and create the icon with that size
        if (iconUrl.endsWith(".svg")) {
            const size = await mapMarkers.fetchSvgSize(iconUrl);
            const iconSizeTuple: [number, number] = size ?? [64, 64]; // Fallback to [64, 64] if size is undefined
            finalIcon = L.icon(
                mapUtils.iconOptionsGenerator(iconSizeTuple, iconName, true, iconUrl)
            );
        } else {
            finalIcon = L.icon(
                mapUtils.iconOptionsGenerator([64, 64], iconName, true, iconUrl)
            );
        }

        // Cache the icon for future use
        mapMarkers.icons[iconName] = finalIcon;
        return finalIcon;
    } catch (error) {
        // If there's an error loading the icon, log it and return the fallback icon
        console.error(`MapPicker: Error loading icon ${iconName}:`, error);
        return mapMarkers.getMarkerIcon("fallback");
    }
}

/**
 * A React component that renders an interactive Leaflet map for selecting a location.
 *
 * The `MapPicker` displays a map centered at the provided latitude and longitude, with a draggable marker.
 * Users can move the marker by dragging or by clicking on the map. The marker's icon can be customized.
 * When the marker is moved, the `onChange` callback is called with the new coordinates.
 *
 * The map is only rendered when `visible` is `true`. When hidden, the map and marker are fully cleaned up.
 *
 * @param lat - The latitude to center the map and place the marker.
 * @param lng - The longitude to center the map and place the marker.
 * @param icon - The URL or identifier for the marker icon.
 * @param onChange - Callback function called with new latitude and longitude when the marker is moved.
 * @param mapId - Optional HTML id for the map container. Defaults to "map-picker".
 * @param visible - Whether the map should be visible and interactive. Defaults to `true`.
 *
 * @remarks
 * - Uses OpenStreetMap tiles and custom overlays.
 * - The map and marker are fully destroyed and cleaned up when `visible` becomes `false`.
 * - Marker icon updates dynamically when the `icon` prop changes.
 * - The map view and marker position update when `lat` or `lng` props change.
 */
export function MapPicker({
                              lat,
                              lng,
                              icon,
                              onChange,
                              mapId = "map-picker",
                              visible = true,
                          }: MapPickerProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const leafletMapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        // Ensure the map is only initialized when visible
        let isEffectCancelled = false;

        // If the map is visible, initialize it
        if (visible && mapRef.current) {
            if (!leafletMapRef.current) {
                mapRef.current.innerHTML = "";
                const map = L.map(mapRef.current, {
                    zoom: 20,
                    minZoom: 0,
                    maxZoom: 21,
                    fullscreenControl: true,
                }).setView([lat, lng], 18);
                leafletMapRef.current = map;

                L.tileLayer("https://tile.openstreetmap.bzh/ca/{z}/{x}/{y}.png", {
                    minNativeZoom: 0,
                    maxNativeZoom: 19,
                    maxZoom: 21,
                    attribution:
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Tiles courtesy of <a href="https://www.openstreetmap.cat" target="_blank">Breton OpenStreetMap Team</a>',
                    errorTileUrl: "/src/assets/fallbackTile.png",
                }).addTo(map);

                overlayMapBig.addTo(map);

                getEnsuredScaledIcon(icon).then((resolvedIcon) => {
                    // Ensure icon is loaded
                    if (isEffectCancelled || !leafletMapRef.current) {
                        return;
                    }

                    if (
                        markerRef.current &&
                        leafletMapRef.current.hasLayer(markerRef.current)
                    ) {
                        markerRef.current.remove();
                    }
                    markerRef.current = null;

                    const newMarker = L.marker([lat, lng], {
                        draggable: true,
                        icon: resolvedIcon,
                    }).addTo(leafletMapRef.current);
                    markerRef.current = newMarker;

                    // Handle marker drag end
                    newMarker.on("dragend", function (e) {
                        const marker = e.target as L.Marker;
                        const position = marker.getLatLng();
                        onChange(position.lat, position.lng);
                    });
                });

                // Handle map click to update marker position
                map.on("click", function (e: L.LeafletMouseEvent) {
                    if (markerRef.current) {
                        markerRef.current.setLatLng(e.latlng);
                        onChange(e.latlng.lat, e.latlng.lng);
                    }
                });

                // Ensure the map size is correct after rendering
                // This is necessary to avoid issues with the map not displaying correctly
                // when the component is first mounted or resized.
                // Using a timeout to ensure the map is fully rendered before invalidating size
                // This is a workaround for Leaflet's initial rendering issues in React
                // This is especially important if the map is rendered in a hidden state initially.
                // The timeout allows the map to render properly before adjusting its size.

                setTimeout(() => {
                    if (!isEffectCancelled && leafletMapRef.current) {
                        leafletMapRef.current.invalidateSize();
                    }
                }, 100);
            }
        }


        // If the map is not visible, clean up the map and marker
        return () => {
            isEffectCancelled = true;
            if (leafletMapRef.current) {
                leafletMapRef.current.remove();
                leafletMapRef.current = null;
            }
            markerRef.current = null;
        };
    }, [visible]);

    // Update marker position and map view when lat or lng changes
    useEffect(() => {
        if (!leafletMapRef.current || !markerRef.current || !visible) {
            return;
        }
        markerRef.current.setLatLng([lat, lng]);
        leafletMapRef.current.setView([lat, lng]);
    }, [lat, lng, visible]);

    // Update marker icon when the icon prop changes
    useEffect(() => {
        if (!markerRef.current || !icon || !visible) {
            return;
        }
        getEnsuredScaledIcon(icon).then((resolvedIcon) => {
            if (markerRef.current && visible) {
                markerRef.current.setIcon(resolvedIcon);
            } else {
            }
        });
    }, [icon, visible]);

    // return the map container
    return (
        <div>
            <div
                ref={mapRef}
                id={mapId}
                style={{
                    height: "400px",
                    width: "100%",
                    overflow: "hidden",
                    border: "1px solid #ced4da",
                    borderRadius: "var(--bs-border-radius)",
                    display: visible ? "block" : "none",
                }}
            />
        </div>
    );
}
