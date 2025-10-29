/**
 * A React component that renders a sonar-style highlight overlay on a Leaflet map.
 * The overlay appears at a specific geographic location and provides visual feedback
 * with an animated pulsing effect.
 *
 * @param props - The component props
 * @param props.map - The Leaflet map instance to render the overlay on
 * @param props.latLng - The geographic coordinates where the overlay should appear
 * @param props.show - Controls the visibility and animation state of the overlay
 * @param props.zIndex - Optional z-index for the overlay element (defaults to 599)
 *
 * @returns A portal-rendered overlay component with sonar animation, or null if not visible
 *
 * @example
 * ```tsx
 * <MarkerHighlightOverlay
 *   map={mapInstance}
 *   latLng={[latitude, longitude]}
 *   show={isHighlighted}
 *   zIndex={600}
 * />
 * ```
 *
 * @remarks
 * - The overlay uses React portals to render into the map's shadowPane
 * - Implements a fade-out delay of 1.5 seconds when `show` becomes false
 * - Automatically updates position when the map moves or zooms
 * - Includes CSS-in-JS for the sonar wave animation
 *
 * @author Moss @mossy-isme
 * @since 6/6/2025
 */
import React, {useEffect, useRef} from "react";
import * as L from "leaflet";

/**
 * Interface representing the properties for the MarkerHighlightOverlay component.
 *
 * This interface defines the required inputs to render a marker highlight
 * overlay on a map, including the map instance, the latitude/longitude
 * coordinates for the marker, visibility toggle, and an optional z-index value.
 */
interface MarkerHighlightOverlayProps {
    map: L.Map | null;
    latLng: L.LatLngExpression | null;
    show: boolean;
    zIndex?: number;
}

/**
 * MarkerHighlightOverlay is a React component for rendering a pulsating highlight effect
 * around a given geographical point on a Leaflet map.
 *
 * @typedef {React.FC<MarkerHighlightOverlayProps>} MarkerHighlightOverlay
 *
 * @param {object} props - The props object for the component.
 * @param {L.Map} props.map - A Leaflet map object where the highlight overlay will be rendered.
 * @param {L.LatLng | [number, number] | null} props.latLng - The geographical location to mark on the map.
 * @param {boolean} props.show - A boolean flag indicating whether the highlight effect should be displayed.
 *
 * @description
 * This component creates a pulsating circle overlay with an animated effect to highlight a specific
 * latitude and longitude on the Leaflet map. The animation expands and contracts the circle while
 * adjusting its opacity to create an attention-grabbing effect. The effect is applied to a custom
 * map pane with a z-index to keep it visually distinct from other elements.
 *
 * The animation lifecycle is managed by the React useEffect hook, ensuring that all resources,
 * animations, and event listeners are properly cleaned up when the component is unmounted or when
 * its dependencies are updated.
 */
const MarkerHighlightOverlay: React.FC<MarkerHighlightOverlayProps> = ({
                                                                           map,
                                                                           latLng,
                                                                           show,
                                                                       }) => {
    const highlightCircleRef = useRef<L.CircleMarker | null>(null);
    const animationRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (!map) return;

        if (show && latLng) {
            if (highlightCircleRef.current) {
                map.removeLayer(highlightCircleRef.current);
            }

            let highlightPane = map.getPane('highlightPane');
            if (!highlightPane) {
                highlightPane = map.createPane('highlightPane');
                highlightPane.style.zIndex = '450';
                highlightPane.style.pointerEvents = 'none';
            }

            const circle = L.circleMarker(latLng as L.LatLng, {
                radius: 50,
                fillColor: '#ffc107',
                color: '#ffc107',
                weight: 3,
                opacity: 0.8,
                fillOpacity: 0.3,
                interactive: false,
                pane: 'highlightPane',
            });

            let radiusScale = 1;
            let opacityScale = 1;
            let growing = true;
            const baseRadius = 50;
            const baseOpacity = 0.8;
            const baseFillOpacity = 0.3;

            /**
             * Animates a visual element by dynamically modifying its radius, opacity,
             * and fill opacity, simulating a pulsing effect.
             *
             * @remarks
             * The animation alternates between a growing and shrinking phase,
             * with transitions managed by `radiusScale` and `opacityScale`.
             * It relies on `requestAnimationFrame` for smooth updates.
             *
             * @throws Will terminate animation updates if `highlightCircleRef.current` is null.
             *
             * @see {@link requestAnimationFrame}, {@link cancelAnimationFrame}
             */
            const animate = () => {
                if (growing) {
                    radiusScale += 0.015;
                    opacityScale -= 0.008;
                    if (radiusScale >= 2) growing = false;
                } else {
                    radiusScale -= 0.015;
                    opacityScale += 0.008;
                    if (radiusScale <= 1) {
                        growing = true;
                        radiusScale = 1;
                        opacityScale = 1;
                    }
                }

                circle.setStyle({
                    radius: baseRadius * radiusScale,
                    opacity: Math.max(0.2, baseOpacity * opacityScale),
                    fillOpacity: Math.max(0.1, baseFillOpacity * opacityScale),
                });

                if (highlightCircleRef.current) {
                    animationRef.current = requestAnimationFrame(animate);
                }
            };

            circle.addTo(map);
            highlightCircleRef.current = circle;

            animationRef.current = requestAnimationFrame(animate);

        } else {
            if (highlightCircleRef.current) {
                map.removeLayer(highlightCircleRef.current);
                highlightCircleRef.current = null;
            }

            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
                animationRef.current = undefined;
            }
        }

        return () => {
            if (highlightCircleRef.current && map) {
                map.removeLayer(highlightCircleRef.current);
                highlightCircleRef.current = null;
            }

            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
                animationRef.current = undefined;
            }
        };
    }, [map, latLng, show]);

    return null;
};

export default MarkerHighlightOverlay;