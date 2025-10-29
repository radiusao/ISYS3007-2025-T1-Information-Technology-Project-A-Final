/**
 * Custom React hook for fetching and processing maker (tenant) data with optional map markers.
 *
 * This hook fetches tenant data from the `/tenants` API endpoint and processes it into a standardized
 * format. It handles map marker data validation, coordinate verification, and fallback logic for
 * missing or invalid marker properties.
 *
 * @remarks
 * - The hook automatically parses date strings into Date objects for `createdAt` and `updatedAt` fields
 * - Map markers with invalid coordinates (non-numeric latitude/longitude) are filtered out
 * - Missing icon names default to the tenant's category (lowercase) or "fallback"
 * - The `active` property for map markers defaults to `true` if undefined
 * - Uses cleanup logic to prevent state updates on unmounted components
 *
 * @example
 * ```typescript
 * function MapComponent() {
 *   const { makers, isLoadingFetch, error } = useFetchMakers();
 *
 *   if (isLoadingFetch) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   const markersWithLocation = makers.filter(maker => maker.mapMarker?.active);
 *   return <Map markers={markersWithLocation} />;
 * }
 * ```
 *
 * @returns An object containing:
 * - `makers`: Array of processed Maker objects with optional map marker data
 * - `isLoadingFetch`: Boolean indicating if the fetch operation is in progress
 * - `error`: Error object if the fetch operation failed, null otherwise
 *
 * @see {@link Maker} - Interface for individual maker/tenant data
 * @see {@link MapMarker} - Interface for map marker data structure
 *
 * @author Moss @mossy-isme
 * @since 3/6/2025
 */
import {useEffect, useMemo, useState} from "react";
import {fetchFromAPI} from "../../utils/apiUtils";

/**
 * Represents a marker on a map with associated metadata.
 *
 * @remarks
 * This interface is designed to hold information about a map marker,
 * including its position, appearance, and status. It is commonly used
 * in map-based applications to manage and display markers.
 *
 * @see {@link latitude}, {@link longitude}, {@link iconUrl}
 */
export interface MapMarker {
    id: string;
    tenantId: string;
    icon: string;
    iconUrl?: string;
    latitude: number;
    longitude: number;
    tooltipDirection: string;
    active: boolean;
}

/**
 * Represents a Maker entity with related details such as tenant information, category, location,
 * and additional metadata.
 *
 * @interface Maker
 * @property {string} id - The unique identifier for the Maker.
 * @property {string} tenantName - The name of the Maker or tenant.
 * @property {string} tenantLogo - The URL of the tenant's logo.
 * @property {string} category - The category the Maker belongs to.
 * @property {string} location - The physical location of the Maker.
 * @property {string} businessHours - The operating hours of the Maker.
 * @property {boolean} isVenue - Indicates if the Maker is also a venue.
 * @property {string} phone - The contact phone number for the Maker.
 * @property {string} website - The website URL for the Maker.
 * @property {string} description - A brief description of the Maker.
 * @property {string} backgroundImage - The URL of the Maker's background image.
 * @property {boolean} featured - Indicates if the Maker is featured.
 * @property {string} url - The Maker's dedicated URL.
 * @property {Date} createdAt - The timestamp when the Maker was created.
 * @property {Date} updatedAt - The timestamp when the Maker was last updated.
 * @property {MapMarker} [mapMarker] - Optional map marker details associated with the Maker.
 * @see MapMarker - For more information on the MapMarker interface used here.
 */
export interface Maker {
    id: string;
    tenantName: string;
    tenantLogo: string;
    category: string;
    location: string;
    businessHours: string;
    isVenue: boolean;
    phone: string;
    website: string;
    description: string;
    backgroundImage: string;
    featured: boolean;
    url: string;
    createdAt: Date;
    updatedAt: Date;
    mapMarker?: MapMarker;
}

/**
 * Custom hook to fetch and process maker (tenant) data from an API.
 *
 * @returns An object containing:
 * - `makers`: An array of processed maker objects.
 * - `isLoadingFetch`: A boolean indicating the loading state of the fetch process.
 * - `error`: An `Error` object if an error occurred, or `null` otherwise.
 * @throws Will set an `Error` object in the returned `error` field if the fetch operation fails.
 * @remarks This hook performs data transformation, including date parsing and validation of map marker information.
 * @see Maker, MapMarker
 */
export function useFetchMakers(): {
    makers: Maker[]; isLoadingFetch: boolean; error: Error | null;
} {
    const [isLoadingFetch, setIsLoading] = useState(true);
    const [makers, setMakers] = useState<Maker[]>([]);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                setIsLoading(true);
                setError(null);

                const rawTenantData = await fetchFromAPI<Array<Record<string, any>>>("tenants");

                const processedMakers: Maker[] = rawTenantData.map((item) => {
                    const maker: Partial<Maker> & { mapMarker?: Partial<MapMarker> } = {
                        ...item,
                        createdAt: new Date(item.createdAt as string),
                        updatedAt: new Date(item.updatedAt as string),
                    };

                    if (item.mapMarker && typeof item.mapMarker === 'object') {
                        const mm = item.mapMarker as Partial<MapMarker>;

                        if (typeof mm.latitude !== 'number' || typeof mm.longitude !== 'number') {
                            console.warn(`Invalid or missing coordinates for map marker of tenant: ${item.tenantName || item.name}. Skipping marker.`);
                            maker.mapMarker = undefined;
                        } else {
                            if (!mm.icon) {
                                console.warn(`No icon name or invalid icon name for ${item.tenantName || item.name}, using category as fallback.`);
                                mm.icon = (item.category as string)?.toLowerCase() || "fallback";
                            }

                            if (mm.active === undefined) {
                                mm.active = true;
                            }
                            maker.mapMarker = mm as MapMarker;
                        }
                    } else if (item.mapMarker) {
                        console.warn(`Map marker for ${item.tenantName || item.name} is not a valid object:`, item.mapMarker);
                        maker.mapMarker = undefined;
                    }

                    return maker as Maker;
                });

                if (!cancelled) {
                    console.log("Processed makers data (map markers included in initial fetch):", processedMakers.filter((m) => !!m.mapMarker && m.mapMarker.active).length, "active markers of", processedMakers.length, "tenants");
                    setMakers(processedMakers);
                }
            } catch (err: unknown) {
                if (!cancelled) {
                    console.error("Failed to fetch and process makers:", err);
                    setError(err instanceof Error ? err : new Error(String(err)));
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    return useMemo(() => ({makers, isLoadingFetch, error}), [makers, isLoadingFetch, error]);
}

/**
 * Represents the return type of the `useFetchMakers` function.
 *
 * @remarks
 * This type utility captures the return type of the `useFetchMakers`
 * function dynamically. It is used to ensure type safety and better
 * autocomplete support when working with the result of `useFetchMakers`.
 *
 * @see useFetchMakers
 */
export type UseFetchMakersReturnType = ReturnType<typeof useFetchMakers>;
