// src/utils/useGeoJSON.ts - Updated for new API format
import { useState, useEffect } from 'react';
import { fetchFromAPI } from './apiUtils';
import type { StoredGeoJSONArea, GeoJSONData } from './geoJsonUtils';


export function useGeoJSON() {
  const [geoJsonData, setGeoJsonData] = useState<GeoJSONData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const fetchGeoJSONData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log("Fetching GeoJSON data...");
      
      // Get all active GeoJSON areas
      const areas = await fetchFromAPI<StoredGeoJSONArea[]>('geojson');
      
      console.log("GeoJSON API response:", areas);
      
      if (areas && areas.length > 0) {
        // Get the most recent active area
        const activeArea = areas.find(area => area.active) || areas[0];
        console.log("Found active GeoJSON area:", activeArea.id);
        
        if (activeArea.geoJsonData) {
          console.log("GeoJSON features count:", activeArea.geoJsonData.features?.length || 0);
          setGeoJsonData(activeArea.geoJsonData);
        } else {
          console.error("Active area exists but has no geoJsonData property");
          setGeoJsonData(null);
        }
      } else {
        console.warn("No GeoJSON areas found");
        setGeoJsonData(null);
      }
    } catch (err) {
      console.error('Error fetching GeoJSON data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load map data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGeoJSONData();
  }, []);

  const saveGeoJSON = async (data: GeoJSONData): Promise<StoredGeoJSONArea> => {
    try {
      const result = await fetchFromAPI<{ success: boolean; id: string; message: string }>('geojson-admin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      // Construct and return the response
      const savedArea: StoredGeoJSONArea = {
        id: result.id,
        name: data.name || 'Farm Areas',
        description: data.description || 'Map areas and boundaries',
        geoJsonData: data,
        type: 'general',
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      setGeoJsonData(data);
      
      return savedArea;
    } catch (error) {
      console.error('Error saving GeoJSON data:', error);
      throw error;
    }
  };

  const updateGeoJSON = async (id: string, data: Partial<{ name: string; geoJsonData: GeoJSONData }>): Promise<StoredGeoJSONArea> => {
    try {
      const result = await fetchFromAPI<{ success: boolean; data: StoredGeoJSONArea }>(`geojson-admin/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (data.geoJsonData) {
        setGeoJsonData(data.geoJsonData);
      }
      
      return result.data;
    } catch (error) {
      console.error('Error updating GeoJSON data:', error);
      throw error;
    }
  };

  return {
    geoJsonData,
    isLoading,
    error,
    saveGeoJSON,
    updateGeoJSON,
    refetch: fetchGeoJSONData // Proper refetch implementation
  };
}