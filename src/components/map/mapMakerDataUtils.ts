/**
 * @fileoverview Utility functions for converting GeoJSON zone features to Maker objects and validating zone maker data.
 * Provides standardized conversion and validation logic for zone-based maker functionality across the application.
 * @author Moss (mossy-isme)
 * @lastUpdate 8/6/25
 */


import { Maker } from './useFetchMakers';

/**
 * Converts a GeoJSON zone feature with maker page data into a Maker object
 * This standardizes the conversion process used across the app
 */
export function convertZoneToMaker(feature: any): Maker | null {
  if (!feature.properties?.hasMakerPage || !feature.properties?.makerPageData) {
    return null;
  }

  const props = feature.properties;
  const makerData = props.makerPageData;

  return {
    id: generateZoneId(props.name),
    tenantName: props.name,
    description: props.description || "",
    category: makerData.category || "None",
    location: makerData.location || "",
    businessHours: makerData.businessHours || "",
    phone: makerData.phone || "",
    website: makerData.website || "",
    tenantLogo: makerData.tenantLogo || "/src/assets/logo.png",
    backgroundImage: makerData.backgroundImage || "/src/assets/default_backgroundimage.JPG",
    featured: makerData.featured || false,
    url: makerData.url || "",
    isVenue: false,
    mapMarker: undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Generates a consistent zone ID format
 * Reuses the same logic from TenantManagement URL generation
 */
export function generateZoneId(name: string): string {
  return `zone-${name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/--+/g, "-")
    .trim()}`;
}

/**
 * Validates if a zone feature has the required data for maker page functionality
 * This matches the validation logic used in TenantManagement
 */
export function validateZoneMakerData(feature: any): {
  isValid: boolean;
  missingFields: string[];
  hasDescription: boolean;
} {
  const props = feature.properties;
  const makerData = props?.makerPageData;

  const hasDescription =
    props?.description &&
    props.description.trim() !== "" &&
    props.description !== "<p><br></p>" &&
    props.description !== "<p></p>";

  if (!props?.hasMakerPage || !makerData) {
    return {
      isValid: false,
      missingFields: ['hasMakerPage', 'makerPageData'],
      hasDescription,
    };
  }

  const requiredFields = ['category', 'location'];
  const missingFields = requiredFields.filter(field => !makerData[field]?.trim());

  return {
    isValid: missingFields.length === 0 && hasDescription,
    missingFields,
    hasDescription,
  };
}

/**
 * Determines if a zone should show a maker-style popup vs simple feature popup
 */
export function shouldShowMakerPopup(feature: any): boolean {
  const validation = validateZoneMakerData(feature);
  return validation.isValid;
}