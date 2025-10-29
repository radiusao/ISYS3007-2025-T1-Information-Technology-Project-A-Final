// src/utils/geoJsonUtils.ts
import { fetchFromAPI, getAuthHeader } from './apiUtils';

export interface LabelProperties {
  showLabel?: boolean;
  labelText?: string;
  labelSize?: 'small' | 'medium' | 'large';
  labelColor?: string;
  labelBackgroundColor?: string;
  minZoomLabel?: number;
  useCustomPosition?: boolean;
  labelLatitude?: number;
  labelLongitude?: number;
}

export interface GeoJSONFeatureProperties extends LabelProperties {
  name: string;
  description?: string;
  type: string;
  color: string;
  fillColor?: string;
  fillOpacity?: number;
  weight?: number;
  dashArray?: string;
  isRoute?: boolean;
  routeType?: string;
  waypoints?: Array<{
    name: string;
    description?: string;
    order: number;
  }>;
}

export interface GeoJSONFeature {
  type: 'Feature';
  id?: string | number;
  geometry: {
    type: string;
    coordinates: any;
  };
  properties: GeoJSONFeatureProperties;
}

export interface GeoJSONData {
  type: 'FeatureCollection';
  name?: string;
  description?: string;
  features: GeoJSONFeature[];
}

export interface StoredGeoJSONArea {
  id: string;
  name: string;
  description?: string;
  geoJsonData: GeoJSONData;
  type: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

// Fetch GeoJSON data from public API
export const fetchGeoJSONData = async (): Promise<GeoJSONData | null> => {
  try {
    const response = await fetchFromAPI('geojson'); // Uses public endpoint
    return response as GeoJSONData;
  } catch (error) {
    console.error("Error fetching GeoJSON data:", error);
    return null;
  }
};

// Save GeoJSON data via admin API
export const saveGeoJSONData = async (data: GeoJSONData): Promise<boolean> => {
  try {
    await fetchFromAPI('geojson-admin', { // Uses admin endpoint
      method: 'POST',
      headers: getAuthHeader(),
      body: JSON.stringify(data),
    });
    return true;
  } catch (error) {
    console.error("Error saving GeoJSON data:", error);
    return false;
  }
};

// Get all GeoJSON areas (admin only)
export const fetchAllGeoJSONAreas = async () => {
  try {
    const response = await fetchFromAPI('geojson-admin', {
      headers: getAuthHeader(),
    });
    return response;
  } catch (error) {
    console.error("Error fetching all GeoJSON areas:", error);
    return [];
  }
};

// Delete specific GeoJSON area (admin only)
export const deleteGeoJSONArea = async (areaId: string): Promise<boolean> => {
  try {
    await fetchFromAPI(`geojson-admin/${areaId}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    return true;
  } catch (error) {
    console.error("Error deleting GeoJSON area:", error);
    return false;
  }
};

// Validate GeoJSON data structure
export const validateGeoJSON = (data: any): data is GeoJSONData => {
  if (!data || typeof data !== 'object') return false;
  if (data.type !== 'FeatureCollection') return false;
  if (!Array.isArray(data.features)) return false;
  
  return data.features.every((feature: any) => {
    const validGeometryTypes = ['Polygon', 'MultiPolygon', 'Point', 'LineString', 'MultiLineString'];
    return (
      feature.type === 'Feature' &&
      feature.geometry &&
      validGeometryTypes.includes(feature.geometry.type) &&
      Array.isArray(feature.geometry.coordinates) &&
      typeof feature.properties === 'object'
    );
  });
};

export const loadGeoJSONFromUrl = async (url: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch GeoJSON: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error loading GeoJSON:", error);
    return null;
  }
};


// Add default colors for different feature types
export const DEFAULT_COLORS = {
  boundary: {
    color: '#c46929',
    fillColor: '#c46929',
    fillOpacity: 0.4,
    weight: 2,
    dashArray: undefined
  },
  route: {
    color: '#383635',
    fillColor: '#383635',
    weight: 3,
    dashArray: '10, 10',
    fillOpacity: 0
  },
  garden: {
    color: '#783d1a',
    fillColor: '#783d1a',
    fillOpacity: 0.4,
    weight: 2,
    dashArray: undefined
  },
  agricultural: {
    color: '#5e7052',
    fillColor: '#5e7052',
    fillOpacity: 0.3,
    weight: 2,
    dashArray: undefined
  },
  livestock: {
    color: '#ffcc24',
    fillColor: '#ffcc24',
    fillOpacity: 0.3,
    weight: 2,
    dashArray: undefined
  },
  regen: {
    color: '#f7edc7',
    fillColor: '#f7edc7',
    fillOpacity: 0.3,
    weight: 2,
    dashArray: undefined
  },
};

export const getStyleForFeature = (feature: GeoJSONFeature) => {
  const props = feature.properties;
  const featureType = props?.type || 'boundary';
  const defaultStyle = DEFAULT_COLORS[featureType as keyof typeof DEFAULT_COLORS] || DEFAULT_COLORS.boundary;

  // Ensure border color always matches the feature color
  const featureColor = props?.color || defaultStyle.color;
  
  return {
    color: featureColor, // Border/stroke color - this was missing!
    fillColor: props?.fillColor || featureColor, // Fill color defaults to same as border
    fillOpacity: defaultStyle.fillOpacity,
    weight: props?.weight || defaultStyle.weight,
    dashArray: props?.dashArray || defaultStyle.dashArray || undefined
  };
};