/**
 * GeoJSONManagement component module for managing GeoJSON data operations.
 *
 * This module provides a comprehensive interface for handling GeoJSON map data including
 * creation, editing, validation, and persistence of geographic features. The component
 * manages map areas, boundaries, and custom labeling with real-time feedback and
 * interactive editing capabilities.
 *
 * @fileoverview React component for GeoJSON data management with map visualization
 * @author Moss (mossy-isme)
 * @lastUpdate 6/7/25
 */

import {forwardRef, useImperativeHandle, useState, useEffect} from "react";
import {useGeoJSON} from "../../utils/useGeoJSON";
import GeoJSONEditor from "./GeoJSONEditor";
import LoadingScreen from "../ui/LoadingScreen";
import "./GeoJSONEditor.css";

/**
 * An interface representing the management reference for GeoJSON operations.
 * Provides methods to manipulate GeoJSON-related functionalities within the application.
 *
 * @interface GeoJSONManagementRef
 */
export interface GeoJSONManagementRef {
    showAddForm: () => void;
}

/**
 * GeoJSONManagement component is responsible for managing GeoJSON data, allowing addition, editing, and display of map areas and boundaries.
 *
 * This component provides functionality to handle GeoJSON data including validating and saving new data, updating existing data, and managing the display of informational alerts for success or error states during operations.
 *
 * Features:
 * - Displays current map configuration and statistics about areas.
 * - Allows users to add new GeoJSON data as a `FeatureCollection`.
 * - Enables editing of existing GeoJSON data including custom labels and boundaries.
 * - Manages success and error alerts during save or update operations.
 * - Provides a loading screen during data processing.
 *
 * Methods:
 * - `showAddForm`: Opens a new form for adding GeoJSON data.
 */
const GeoJSONManagement = forwardRef<GeoJSONManagementRef>((_props, ref) => {
    const {geoJsonData, isLoading, error, saveGeoJSON, updateGeoJSON} =
        useGeoJSON();
    const [showForm, setShowForm] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentData, setCurrentData] = useState<any>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);

    useEffect(() => {
        // Only update currentData if we're not in edit mode to prevent overlay loss
        if (geoJsonData && !editMode) {
            setCurrentData(geoJsonData);
        }
    }, [geoJsonData, editMode]);

    useImperativeHandle(ref, () => ({
        showAddForm: () => {
            setEditMode(false);
            setCurrentData(null);
            setShowForm(true);
            window.scrollTo({top: 0, behavior: "smooth"});
        },
    }));

    const handleSave = async (newData: any) => {
        setIsSaving(true);
        setErrorMessage("");
        setSuccessMessage("");
        setShowSuccess(false);
        setShowError(false);

        try {
            let result;

            // Check if newData is a valid GeoJSON FeatureCollection
            if (
                newData &&
                typeof newData === "object" &&
                newData.type === "FeatureCollection"
            ) {
                // Check if we have a stored area ID (from previous save/load)
                if (editMode && currentData?.id) {
                    // Update existing - currentData.id is the stored area ID, not geoJsonData.id
                    result = await updateGeoJSON(currentData.id, {
                        geoJsonData: newData,
                    });
                    setSuccessMessage("Map areas and boundaries updated successfully!");
                } else {
                    // Create new
                    result = await saveGeoJSON(newData);
                    setSuccessMessage("Map areas and boundaries saved successfully!");
                    setEditMode(true);
                    // Set the result which should contain the new ID
                    setCurrentData({
                        ...newData,
                        ...result
                    });
                }

                // Hide form and show success
                setShowForm(false);
                setShowError(false);
                setErrorMessage("");
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 5000);

                // Scroll to top to show a success message
                window.scrollTo({top: 0, behavior: "smooth"});
            } else {
                // Invalid data format
                throw new Error("Invalid GeoJSON data format received");
            }
        } catch (error) {
            console.error("Save error:", error);

            // Clear any previous success states and show an error
            setShowSuccess(false);
            setSuccessMessage("");
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to save map areas. Please try again."
            );
            setShowError(true);
            setTimeout(() => setShowError(false), 8000);

            // Scroll to top to show an error message
            window.scrollTo({top: 0, behavior: "smooth"});
        } finally {
            setIsSaving(false);
        }
    };

    const handleEdit = () => {
        if (geoJsonData) {

            if (currentData === geoJsonData) {
                setEditMode(true);
                setShowForm(true);
            } else {
                const dataToEdit = {
                    ...geoJsonData,
                    id: currentData?.id || undefined
                };

                setCurrentData(dataToEdit);
                setEditMode(true);
                setShowForm(true);
            }

            setTimeout(() => {
                window.scrollTo({top: 0, behavior: "smooth"});
            }, 100);
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditMode(false);
        setCurrentData(null);
        setErrorMessage("");
        setSuccessMessage("");
        setShowSuccess(false);
        setShowError(false);
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return "Never";
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="geojson-management">
            {/* Loading Screen */}
            {(isLoading || isSaving) && (
                <LoadingScreen
                    loading={true}
                    showLogoPhase={false}
                    loadingText={isSaving ? "Saving map areas..." : "Loading map data..."}
                />
            )}

            {/* Success Alert */}
            {showSuccess && successMessage && (
                <div
                    className="alert alert-success alert-dismissible fade show"
                    role="alert"
                >
                    <i className="bi bi-check-circle me-2"></i>
                    {successMessage}
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={() => {
                            setShowSuccess(false);
                            setSuccessMessage("");
                        }}
                    ></button>
                </div>
            )}

            {/* Error Alert */}
            {(showError && errorMessage) || error ? (
                <div
                    className="alert alert-danger alert-dismissible fade show"
                    role="alert"
                >
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {errorMessage || error}
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={() => {
                            setShowError(false);
                            setErrorMessage("");
                        }}
                    ></button>
                </div>
            ) : null}

            {/* Header Section */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4>Manage Map Areas & Boundaries</h4>
                <div className="btn-group">
                    <button
                        className="btn btn-outline-secondary"
                        onClick={() => window.location.reload()}
                        disabled={isSaving}
                        title="Refresh data"
                    >
                        <i className="bi bi-arrow-clockwise me-1"></i>
                        Refresh
                    </button>
                    {geoJsonData && (
                        <button
                            className="btn btn-outline-primary"
                            onClick={handleEdit}
                            disabled={isSaving}
                        >
                            <i className="bi bi-pencil me-1"></i>
                            Edit Current Areas
                        </button>
                    )}
                </div>
            </div>

            {/* Current Data Summary */}
            {geoJsonData && !showForm && (
                <div className="card mb-4">
                    <div className="card-header">
                        <h6 className="mb-0">
                            <i className="bi bi-map me-2"></i>
                            Current Map Configuration
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="row">
                            <div className="col-md-4">
                                <div className="d-flex align-items-center mb-2">
                                    <i className="bi bi-geo-alt-fill text-primary me-2"></i>
                                    <span className="fw-bold">Total Areas:</span>
                                    <span className="ms-2 badge bg-primary">
                    {geoJsonData.features?.length || 0}
                  </span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="d-flex align-items-center mb-2">
                                    <i className="bi bi-tag-fill text-success me-2"></i>
                                    <span className="fw-bold">Labeled Areas:</span>
                                    <span className="ms-2 badge bg-success">
                    {geoJsonData.features?.filter(
                        (f: any) => f.properties?.showLabel !== false
                    ).length || 0}
                  </span>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="d-flex align-items-center mb-2">
                                    <i className="bi bi-pin-map-fill text-warning me-2"></i>
                                    <span className="fw-bold">Custom Labels:</span>
                                    <span className="ms-2 badge bg-warning text-dark">
                    {geoJsonData.features?.filter(
                        (f: any) => f.properties?.useCustomPosition
                    ).length || 0}
                  </span>
                                </div>
                            </div>
                        </div>
                        <hr className="my-3"/>
                        <div className="row">
                            <div className="col-md-6">
                                <small className="text-muted">
                                    <i className="bi bi-clock me-1"></i>
                                    Last updated: {formatDate(currentData?.updatedAt)}
                                </small>
                            </div>
                            <div className="col-md-6 text-end">
                                <small className="text-muted">
                                    <i className="bi bi-person me-1"></i>
                                    Configuration: {currentData?.name || "Farm Areas"}
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Form Section */}
            {showForm && (
                <div className="card mb-4">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">
                            <i className="bi bi-map me-2"></i>
                            {editMode
                                ? "Edit Map Areas & Boundaries"
                                : "Create New Map Configuration"}
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Close"
                            onClick={resetForm}
                            disabled={isSaving}
                        />
                    </div>
                    <div className="card-body">
                        <GeoJSONEditor initialData={currentData} onSave={handleSave}/>
                    </div>
                </div>
            )}

            {/* Feature List Table */}
            {geoJsonData?.features &&
                geoJsonData.features.length > 0 &&
                !showForm && (
                    <div className="card">
                        <div className="card-header">
                            <h6 className="mb-0">
                                <i className="bi bi-list-ul me-2"></i>
                                Current Map Features
                            </h6>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-striped table-hover">
                                    <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Type</th>
                                        <th>Label Settings</th>
                                        <th>Color</th>
                                        <th>Coordinates</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {geoJsonData.features.map((feature: any, index: number) => (
                                        <tr key={feature.id || index}>
                                            <td>
                                                <strong>
                                                    {feature.properties?.name || "Unnamed Area"}
                                                </strong>
                                                {feature.properties?.description && (
                                                    <>
                                                        <br/>
                                                        <small className="text-muted">
                                                            {feature.properties.description.length > 50
                                                                ? `${feature.properties.description.substring(
                                                                    0,
                                                                    50
                                                                )}...`
                                                                : feature.properties.description}
                                                        </small>
                                                    </>
                                                )}
                                            </td>
                                            <td>
                          <span
                              className={`badge ${
                                  feature.properties?.type === "route"
                                      ? "bg-info"
                                      : feature.properties?.type === "boundary"
                                          ? "bg-success"
                                          : "bg-secondary"
                              }`}
                          >
                            {feature.properties?.type || "general"}
                          </span>
                                            </td>
                                            <td>
                                                {feature.properties?.showLabel !== false ? (
                                                    <div>
                              <span className="badge bg-success">
                                <i className="bi bi-eye me-1"></i>
                                Visible
                              </span>
                                                        {feature.properties?.useCustomPosition && (
                                                            <div className="mt-1">
                                  <span className="badge bg-warning text-dark">
                                    <i className="bi bi-pin-map me-1"></i>
                                    Custom Position
                                  </span>
                                                            </div>
                                                        )}
                                                        <div className="mt-1">
                                                            <small className="text-muted">
                                                                Size:{" "}
                                                                {feature.properties?.labelSize || "medium"} |
                                                                Zoom: {feature.properties?.minZoomLabel || 19}
                                                                +
                                                            </small>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="badge bg-secondary">
                              <i className="bi bi-eye-slash me-1"></i>
                              Hidden
                            </span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div
                                                        className="me-2"
                                                        style={{
                                                            width: "20px",
                                                            height: "20px",
                                                            backgroundColor:
                                                                feature.properties?.color || "#22a6b3",
                                                            border: "1px solid #dee2e6",
                                                            borderRadius: "3px",
                                                        }}
                                                    ></div>
                                                    <small className="text-muted">
                                                        {feature.properties?.color || "#22a6b3"}
                                                    </small>
                                                </div>
                                            </td>
                                            <td>
                                                <small className="text-muted">
                                                    {feature.geometry?.type || "Unknown"}
                                                    {feature.properties?.useCustomPosition &&
                                                        feature.properties?.labelLatitude &&
                                                        feature.properties?.labelLongitude && (
                                                            <div>
                                                                Label:{" "}
                                                                {feature.properties.labelLatitude.toFixed(6)},{" "}
                                                                {feature.properties.labelLongitude.toFixed(6)}
                                                            </div>
                                                        )}
                                                </small>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

            {/* Empty State */}
            {!geoJsonData && !isLoading && !showForm && (
                <div className="card">
                    <div className="card-body text-center py-5">
                        <i
                            className="bi bi-map"
                            style={{fontSize: "3rem", color: "#6c757d"}}
                        ></i>
                        <h5 className="mt-3 text-muted">No Map Areas Configured</h5>
                        <p className="text-muted">
                            Get started by creating your first map configuration with areas
                            and boundaries.
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setEditMode(false);
                                setCurrentData(null);
                                setShowForm(true);
                            }}
                        >
                            <i className="bi bi-plus-circle me-1"></i>
                            Create Map Configuration
                        </button>
                    </div>
                </div>
            )}


            {/* Instructions */}
            <div className="mt-4">
                <div className="alert alert-info">
                    <h6>
                        <i className="bi bi-info-circle me-2"></i>Map Management
                        Instructions:
                    </h6>
                    <ul className="mb-0">
                        <li>
                            <strong>Drawing Tools:</strong> Use the toolbar to create
                            polygons, and markers
                        </li>
                        <li>
                            <strong>Label Customization:</strong> Configure text labels with
                            custom positions, colors, and visibility
                        </li>
                        <li>
                            <strong>Edit Properties:</strong> Click on features to edit names,
                            descriptions, and label settings
                        </li>
                        <li>
                            <strong>Position Control:</strong> Use the mini-map to precisely
                            position custom labels
                        </li>
                        <li>
                            <strong>Save Changes:</strong> All modifications must be saved
                            using the "Save" button
                        </li>
                        <li>
                            <strong>Import/Export:</strong> Backup and restore configurations
                            using GeoJSON files
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
});

/**
 * A property that holds the display name for the GeoJSONManagement class or module.
 * This can be used to represent the name of the function/module in a human-readable format.
 */
GeoJSONManagement.displayName = "GeoJSONManagement";

export default GeoJSONManagement;
