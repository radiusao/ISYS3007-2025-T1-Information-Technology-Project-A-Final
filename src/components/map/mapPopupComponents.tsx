/**
 * @fileoverview Popup content components for displaying tenant and feature details in map overlays.
 * Provides reusable popup content components with close functionality and conditional rendering
 * based on loading states and data availability.
 * @author Moss (mossy-isme)
 * @lastUpdate 7/6/2025
 */

import DOMPurify from "dompurify";
import TenantDetailPopup from "../ui/TenantDetailPopup";
import {Maker} from "./useFetchMakers";
import styles from "../CustomStyling.module.css";

/**
 * Props interface for the TenantDetailPopupContent component.
 *
 * This interface defines the structure of the properties passed to the
 * TenantDetailPopupContent component, which likely renders a popup with
 * content related to a tenant's details.
 *
 * Properties:
 * - `isLoadingDetail`: A boolean indicating whether the tenant detail data is currently being loaded.
 * - `selectedTenantForDetail`: An instance of the Maker type or null, representing the tenant whose
 *   details are to be displayed. If null, no tenant is selected.
 * - `onClose`: A callback function that is triggered when the popup is closed.
 */
interface TenantDetailPopupContentProps {
    isLoadingDetail: boolean;
    selectedTenantForDetail: Maker | null;
    onClose: () => void;
}

/**
 * Component to render the popup content displaying tenant details.
 *
 * @param {Object} props - The properties object.
 * @param {boolean} props.isLoadingDetail - Indicator if the tenant details are being loaded.
 * @param {object|null} props.selectedTenantForDetail - The selected tenant's details to display. Null if no tenant is selected.
 * @param {Function} props.onClose - The callback function to handle the close action for the popup.
 * @return {JSX.Element} The rendered popup content for tenant details.
 */
export function TenantDetailPopupContent({
                                             isLoadingDetail,
                                             selectedTenantForDetail,
                                             onClose,
                                         }: TenantDetailPopupContentProps) {
    return (
        <>
            <button
                onClick={onClose}
                className="map-detail-popup-close"
                aria-label="Close details"
            >
                &times;
            </button>
            <div className="map-detail-popup-content">
                {isLoadingDetail && <p>Loading details...</p>}
                {!isLoadingDetail && selectedTenantForDetail && (
                    <TenantDetailPopup currentTenant={selectedTenantForDetail}/>
                )}
                {!isLoadingDetail && !selectedTenantForDetail && (
                    <p>No details to display.</p>
                )}
            </div>
        </>
    );
}

/**
 * Interface representing the properties for the FeatureDetailPopupContent component.
 *
 * @interface FeatureDetailPopupContentProps
 *
 * @property {any} selectedFeature - The currently selected feature to display details for.
 * @property {() => void} onClose - Callback function to handle closing of the popup.
 */
interface FeatureDetailPopupContentProps {
    selectedFeature: any;
    onClose: () => void;
}

/**
 * Renders a popup content for displaying details of a selected feature and provides a close button.
 *
 * @param {Object} props - The properties object.
 * @param {Object} props.selectedFeature - The feature object containing details to display.
 * @param {Function} props.onClose - Callback function to handle the popup close action.
 * @return {JSX.Element} The rendered JSX content for the feature detail popup.
 */
export function FeatureDetailPopupContent({
                                              selectedFeature,
                                              onClose,
                                          }: FeatureDetailPopupContentProps) {
    return (
        <>
            <button
                onClick={onClose}
                className="map-detail-popup-close"
                aria-label="Close details"
            >
                &times;
            </button>
            <div className="map-detail-popup-content" style={{margin: "1rem"}}>
                {selectedFeature && (
                    <div>
                        <h1 className={`${styles.display_1}`}>
                            {selectedFeature.properties?.name || "Unnamed Feature"}
                        </h1>
                        {selectedFeature.properties?.type && (
                            <h2 className={`${styles.display_2}`}>
                                {selectedFeature.properties.type.charAt(0).toUpperCase() +
                                    selectedFeature.properties.type.slice(1).toLowerCase()}
                            </h2>
                        )}
                        {selectedFeature.properties?.description &&
                            selectedFeature.properties.description.trim() !== "" && (
                                <div
                                    className="map-detail-popup-description"
                                    dangerouslySetInnerHTML={{
                                        __html: DOMPurify.sanitize(
                                            selectedFeature.properties.description,
                                            {USE_PROFILES: {html: true}}
                                        ),
                                    }}
                                />
                            )}
                        {(!selectedFeature.properties?.description ||
                            selectedFeature.properties.description.trim() === "") && (
                            <p style={{fontStyle: "italic", color: "#999"}}>
                                No description available for this feature.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
