/**
 * @fileoverview Utilities for finding map markers by tenant name within Leaflet layer groups.
 * Provides functionality to search through both dynamic and static marker collections
 * to locate markers associated with specific tenants.
 *
 * @author Moss (mossy-isme)
 * @lastUpdate 7/6/2025
 */

import * as L from "leaflet";
import { CustomMarker } from "./mapMarkers";

/**
 * Finds a marker associated with the given tenant name by searching within static and dynamic marker groups.
 *
 * @param {string} tenantName - The name of the tenant to search for.
 * @param {Object} markerGroups - An object containing the static and dynamic marker groups.
 * @param {L.LayerGroup} markerGroups.staticMarkerGroup - The static marker group to search in.
 * @param {L.LayerGroup} markerGroups.dynamicMarkerGroup - The dynamic marker group to search in.
 * @param {Array} makers - An array of maker objects associated with the markers.
 * @return {L.Marker | null} - The found marker if a match is located; otherwise, returns null.
 */
export function findMarkerByTenantName(
  tenantName: string,
  markerGroups: {
    staticMarkerGroup: L.LayerGroup;
    dynamicMarkerGroup: L.LayerGroup;
  },
  makers: any[]
): L.Marker | null {
  if (!tenantName) return null;

  /**
   * A normalized version of the tenant name used for search operations.
   * This variable stores the processed tenant name by removing all
   * whitespace characters and converting it to lowercase, ensuring
   * consistent formatting for case-insensitive and whitespace-tolerant
   * comparisons.
   *
   * Transformations applied:
   * - Removes all spaces and whitespace characters within the tenant name.
   * - Converts all characters to lowercase.
   */
  const normalizedSearchName = tenantName.replace(/\s+/g, "").toLowerCase();
  let foundMarker: L.Marker | null = null;

  // Search dynamic markers first
  markerGroups.dynamicMarkerGroup.eachLayer((layer) => {
    if (layer instanceof CustomMarker && layer.markerId) {
      const matchingMaker = makers.find((maker) => {
        if (!maker.mapMarker?.active) return false;

        const markerBelongsToMaker =
          layer.markerId === maker.id ||
          layer.markerId === maker.url ||
          layer.markerId === maker.tenantName.toLowerCase().replace(/\s+/g, "-");

        if (!markerBelongsToMaker) return false;

        const normalizedTenantName = maker.tenantName
          .replace(/\s+/g, "")
          .toLowerCase();
        return normalizedTenantName === normalizedSearchName;
      });

      if (matchingMaker) {
        foundMarker = layer;
      }
    }
  });

  // Search static markers as fallback
  if (!foundMarker) {
    markerGroups.staticMarkerGroup.eachLayer((layer) => {
      if (layer instanceof CustomMarker) {
        const normalizedMarkerId = layer.markerId
          ?.replace(/\s+/g, "")
          .toLowerCase();
        if (normalizedMarkerId === normalizedSearchName) {
          foundMarker = layer;
        }
      }
    });
  }

  return foundMarker;
}