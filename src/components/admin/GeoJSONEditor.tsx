/**
 * A comprehensive React component for editing GeoJSON data with an interactive map interface.
 * Provides functionality for creating, editing, and deleting geographic features with customizable
 * properties including styling, labeling, and maker page integration.
 *
 * Features:
 * - Interactive map using Leaflet with drawing tools
 * - Rich text editing for feature descriptions using Quill editor
 * - Customizable feature properties (colors, styles, labels)
 * - Maker page integration for business/location information
 * - Support for various geometry types (polygons, polylines, markers)
 * - Real-time feature editing and property management
 * - Label positioning with custom coordinate support
 *
 * @component
 * @param {GeoJSONEditorProps} props - Component properties
 * @param {any} [props.initialData] - Initial GeoJSON data to load
 * @param {(geoJsonData: any) => void} props.onSave - Callback fired when data is saved
 *
 * @example
 * ```tsx
 * <GeoJSONEditor
 *   initialData={existingGeoJSON}
 *   onSave={(data) => console.log('Saved:', data)}
 * />
 *
 * @author Moss (mossy-isme)
 * @lastUpdate 6/7/25
 */


import React, {useCallback, useEffect, useRef, useState} from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";
import {DEFAULT_COLORS, getStyleForFeature} from "../../utils/geoJsonUtils";
import {fetchFromAPI} from "../../utils/apiUtils";
import Quill from "quill";
import "quill/dist/quill.snow.css"; // Import Quill's
import truncate from "truncate-html";
import DOMPurify from "dompurify";

import {overlayMapBig} from "../map/mapOverlays";

/**
 * Interface representing the properties for a GeoJSON editor component.
 *
 * @property {any} [initialData] - Optional initial GeoJSON data to populate the editor.
 * @property {(geoJsonData: any) => void} onSave - Callback function triggered when the GeoJSON data is saved.
 *   Receives the updated GeoJSON data as a parameter.
 */
interface GeoJSONEditorProps {
    initialData?: any;
    onSave: (geoJsonData: any) => void;
}

/**
 * Represents the data structure for a feature form used in a mapping or geographic visualization context.
 */
interface FeatureFormData {
    labelLatitude: any;
    labelLongitude: any;
    useCustomPosition: any;
    name: string;
    description: string;
    type: string;
    color: string;
    fillColor: string;
    fillOpacity: number;
    weight: number;
    dashArray?: string;
    routeType?: string;
    waypoints: string;
    showLabel: boolean;
    labelText: string;
    labelSize: "small" | "medium" | "large";
    labelColor: string;
    minZoomLabel: number;

    hasMakerPage: boolean;
    makerPageData?: {
        tenantLogo: string;
        category: string;
        location: string;
        businessHours?: string;
        phone?: string;
        website?: string;
        backgroundImage: string;
        featured: boolean;
        url: string;
    };
}

/**
 * Represents the initial data structure for a feature form.
 *
 * This object defines the default properties and values for a feature form
 * that will be used in the application. It contains various attributes
 * such as the feature's name, description, type, style properties, labeling
 * options, and additional maker page details.
 *
 * @typedef {Object} FeatureFormData
 * @property {string} name The name of the feature. Defaults to an empty string.
 * @property {string} description The description of the feature. Defaults to an empty string.
 * @property {string} type The type/category of the feature. Defaults to "boundary".
 * @property {string} color The primary color for the feature. Defaults to "#22a6b3".
 * @property {string} fillColor The fill color for polygons or closed shapes. Defaults to "#22a6b3".
 * @property {number} fillOpacity Opacity level of the fill color, ranging from 0 to 1. Defaults to 0.4.
 * @property {number} weight Line thickness for the feature's borders. Defaults to 2.
 * @property {string|undefined} dashArray Dash pattern for the border line. Defaults to undefined.
 * @property {string} routeType The type of route associated with the feature. Defaults to "custom".
 * @property {string} waypoints Waypoints or coordinates for the feature's route. Defaults to an empty string.
 * @property {boolean}*/
const initialFeatureFormData: FeatureFormData = {
    name: "",
    description: "",
    type: "boundary",
    color: "#22a6b3",
    fillColor: "#22a6b3",
    fillOpacity: 0.4,
    weight: 2,
    dashArray: undefined,
    routeType: "custom",
    waypoints: "",
    showLabel: true,
    labelText: "",
    labelSize: "medium",
    labelColor: "#000000",
    minZoomLabel: 19,
    labelLatitude: undefined,
    labelLongitude: undefined,
    useCustomPosition: undefined,

    hasMakerPage: false,
    makerPageData: {
        tenantLogo: "/src/assets/logo.png",
        category: "None",
        location: "",
        businessHours: "",
        phone: "",
        website: "",
        backgroundImage: "/src/assets/default_backgroundimage.JPG",
        featured: false,
        url: "",
    },
};

/**
 * Represents a list of category options, each consisting of a value and a label.
 * These options can be used for categorization purposes in applications such as dropdown menus.
 *
 * @type {Array<{value: string, label: string}>}
 */
const categoryOptions = [{value: "None", label: "None"}, {value: "Food", label: "Food"}, {
    value: "Retail",
    label: "Retail"
}, {value: "Services", label: "Services"}, {value: "Activities", label: "Activities"}, {
    value: "Venue",
    label: "Venue"
}, {value: "Info Point", label: "Info Point"}, {value: "Paddock", label: "Paddock"},];

/**
 * A React functional component for managing GeoJSON data using an editable map interface,
 * feature customization options, and integrated text editing for properties.
 *
 * This component is designed to support a wide range of use cases, including adding, editing,
 * and deleting features on a map, customizing feature properties, and interacting with
 * GeoJSON data through a user-friendly UI.
 *
 * Properties:
 * - Controls user interactions with a map using Leaflet for rendering spatial features.
 * - Enables creating and editing GeoJSON data.
 * - Supports customization of features such as type, color, description, and route properties.
 * - Provides rich text editing for feature descriptions using Quill.
 * - Handles CRUD operations on GeoJSON features.
 *
 * Props:
 * - `initialData` (object): The initial GeoJSON data to load and edit within the editor.
 * - `onSave` (function): Callback function triggered when GeoJSON data is saved, passing the updated data.
 *
 * Local State:
 * - Manages state for map initialization, editable data, UI interactions, feature customization,
 *   and success/error notifications. Includes specialized states for Quill editing, feature forms,
 *   and interaction tracking.
 *
 * Events:
 * - Handles dynamic event bindings and user interactions with map layers, such as adding and deleting features,
 *   updating properties, and managing feature popups.
 *
 * Dependencies:
 * - Uses Leaflet for map rendering and feature manipulation.
 * - Leverages Quill for rich text editing*/
const GeoJSONEditor: React.FC<GeoJSONEditorProps> = ({
                                                         initialData, onSave,
                                                     }) => {
    const mapRef = useRef<L.Map | null>(null);
    const mapDivRef = useRef<HTMLDivElement>(null);
    const drawnItemsRef = useRef<L.FeatureGroup | null>(null);
    const drawControlRef = useRef<L.Control.Draw | null>(null);
    const [editableData, setEditableData] = useState(initialData);
    const [isInitialized, setIsInitialized] = useState(false);
    const [selectedColor, setSelectedColor] = useState("#22a6b3");

    const quillRef = useRef<Quill | null>(null);
    const quillContainerRef = useRef<HTMLDivElement>(null);

    // Feature form states
    const [showFeatureForm, setShowFeatureForm] = useState(false);
    const [featureFormData, setFeatureFormData] = useState<FeatureFormData>(initialFeatureFormData);
    const [pendingLayer, setPendingLayer] = useState<any>(null);
    const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);

    // Success/Error states
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const [isSaving, setIsSaving] = useState(false);
    const [savedGeoJsonId, setSavedGeoJsonId] = useState<string | null>(null);

    const typeOptions = [{value: "boundary", label: "Boundary/Area"}, {
        value: "agricultural",
        label: "Agricultural Area"
    }, {value: "livestock", label: "Livestock Area"}, {value: "route", label: "Route/Path"}, {
        value: "regen",
        label: "Regenerative Area"
    }, {value: "garden", label: "Garden Area"},];

    const routeTypeOptions = [{value: "walking", label: "Walking Path"}, {value: "custom", label: "Custom Route"},];

    // Initialize Quill editor when form is shown
    useEffect(() => {
        if (showFeatureForm && quillContainerRef.current && !quillRef.current) {
            try {
                // Initialize Quill with a simple toolbar
                quillRef.current = new Quill(quillContainerRef.current, {
                    theme: "snow", placeholder: "Enter feature description...", modules: {
                        toolbar: [["bold", "italic", "underline"], [{list: "ordered"}, {list: "bullet"}], ["link"], ["clean"],],
                    },
                });

                // Set initial content
                if (featureFormData.description) {
                    quillRef.current.root.innerHTML = featureFormData.description;
                }

                // Listen for text changes
                quillRef.current.on("text-change", () => {
                    if (quillRef.current) {
                        const html = quillRef.current.root.innerHTML;
                        setFeatureFormData((prev) => ({
                            ...prev, description: html === "<p><br></p>" ? "" : html,
                        }));
                    }
                });
            } catch (quillError) {
                console.error("Error initializing Quill:", quillError);
            }
        }

        // Update Quill content when form data changes (for editing mode)
        if (quillRef.current && featureFormData.description !== undefined) {
            const currentContent = quillRef.current.root.innerHTML;
            const newContent = featureFormData.description || "";

            // Only update if content is different to avoid cursor issues
            if (currentContent !== newContent && newContent !== "<p><br></p>") {
                quillRef.current.root.innerHTML = newContent;
            }
        }
    }, [showFeatureForm, featureFormData.description]);

    const bindFeaturePopup = useCallback((layer: L.Layer, feature: any) => {
        const props = feature.properties || {};
        // Ensure layer has an ID - create one if missing
        if (!(layer as any)._leaflet_id) {
            (layer as any)._leaflet_id = Date.now() + Math.random();
        }

        const layerId = (layer as any)._leaflet_id;

        // Create popup content with edit button
        const popupContent = `
      <div class="feature-popup">
        <h6>${props.name || "Unnamed Feature"}</h6>
        <p><strong>Type:</strong> ${props.type || "General"}</p>
        <p><strong>Description:</strong> ${truncate(DOMPurify.sanitize(props.description, {
            USE_PROFILES: {html: true},
        }), {
            length: 40, ellipsis: "…",
        }) || "No description"}</p>
        ${props.isRoute ? `<p><strong>Route Type:</strong> ${props.routeType || "Custom"}</p>` : ""}
        <hr>
        <div class="d-flex gap-2">
          <button 
            class="btn btn-sm btn-primary edit-feature-btn" 
            data-layer-id="${layerId}"
            style="font-size: 0.75rem;">
            <i class="bi bi-pencil me-1"></i>Edit Properties
          </button>
          <button 
            class="btn btn-sm btn-outline-danger delete-feature-btn" 
            data-layer-id="${layerId}"
            style="font-size: 0.75rem;">
            <i class="bi bi-trash me-1"></i>Delete
          </button>
        </div>
      </div>
    `;

        layer.bindPopup(popupContent);

        // Handle popup open event to attach button listeners
        layer.on("popupopen", () => {
            const popup = layer.getPopup();
            if (popup && popup.getElement()) {
                const popupElement = popup.getElement();
                if (popupElement) {
                    const editBtn = popupElement.querySelector(".edit-feature-btn");
                    const deleteBtn = popupElement.querySelector(".delete-feature-btn");

                    if (editBtn) {
                        editBtn.addEventListener("click", (e) => {
                            e.stopPropagation();
                            const layerId = editBtn.getAttribute("data-layer-id");
                            if (layerId) {
                                editFeatureProperties(layerId.toString());
                                layer.closePopup();
                            }
                        });
                    }

                    if (deleteBtn) {
                        deleteBtn.addEventListener("click", (e) => {
                            e.stopPropagation();
                            const layerId = deleteBtn.getAttribute("data-layer-id");
                            if (layerId && confirm("Are you sure you want to delete this feature?")) {
                                deleteFeature(layerId.toString());
                                layer.closePopup();
                            }
                        });
                    }
                }
            }
        });
    }, []);
    useEffect(() => {
        if (showFeatureForm && featureFormData.useCustomPosition) {
            const timer = setTimeout(() => {
                try {
                    setupLabelPositionMap();
                } catch (setupError) {
                    console.error("Error setting up mini map:", setupError);
                }
            }, 250);

            return () => clearTimeout(timer);
        }
    }, [showFeatureForm, featureFormData.useCustomPosition, featureFormData.color, featureFormData.type, featureFormData.labelText, featureFormData.labelSize, featureFormData.labelColor, editingLayerId, pendingLayer,]);
    useEffect(() => {
        if (!mapDivRef.current || isInitialized) return;

        try {
            delete (L.Icon.Default.prototype as any)._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
                iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
                shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
            });
        } catch (iconError) {
            console.warn("Leaflet icon fix failed:", iconError);
        }

        // Initialize map
        const map = L.map(mapDivRef.current, {
            center: [-28.6358, 153.5536], zoom: 18, zoomControl: true, attributionControl: true,
        });

        mapRef.current = map;

        // Add base layer
        L.tileLayer("https://tile.openstreetmap.bzh/ca/{z}/{x}/{y}.png", {
            minNativeZoom: 0,
            maxNativeZoom: 19,
            maxZoom: 21,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Tiles courtesy of <a href="https://www.openstreetmap.cat" target="_blank">Breton OpenStreetMap Team</a>',
            errorTileUrl: "/src/assets/fallbackTile.png",
        }).addTo(map);

        overlayMapBig.addTo(map);

        // Create feature group for drawn items
        const drawnItems = new L.FeatureGroup();
        drawnItemsRef.current = drawnItems;
        map.addLayer(drawnItems);

        // Load existing GeoJSON data
        if (initialData && initialData.features && initialData.features.length > 0) {
            try {
                const geoJsonLayer = L.geoJSON(initialData, {
                    style: (feature) => {
                        if (!feature) return DEFAULT_COLORS.boundary;
                        const featureWithId = {...feature, id: feature.id ?? "default"};
                        return getStyleForFeature(featureWithId as any);
                    }, pointToLayer: (feature, latlng) => {
                        const featureWithId = {...feature, id: feature.id ?? "default"};
                        const style = getStyleForFeature(featureWithId as any);
                        return L.circleMarker(latlng, {
                            radius: 8, ...style,
                        });
                    }, onEachFeature: (feature, layer) => {
                        (layer as any).feature = feature;
                        bindFeaturePopup(layer, feature);
                    },
                });

                geoJsonLayer.eachLayer((layer) => {
                    drawnItems.addLayer(layer);
                });

                if (drawnItems.getLayers().length > 0) {
                    map.fitBounds(drawnItems.getBounds(), {padding: [20, 20]});
                }
            } catch (error) {
                console.error("Error loading initial GeoJSON data:", error);
            }
        }

        setIsInitialized(true);

        return () => {
            if (mapRef.current) {
                try {
                    if (drawControlRef.current) {
                        mapRef.current.removeControl(drawControlRef.current);
                    }
                    mapRef.current.remove();
                    mapRef.current = null;
                } catch (cleanupError) {
                    console.error("Map cleanup error:", cleanupError);
                }
            }
            setIsInitialized(false);
        };
    }, []);

    // Separate useEffect for draw controls
    useEffect(() => {
        if (!mapRef.current || !isInitialized) return;

        const map = mapRef.current;

        // Remove existing draw control
        if (drawControlRef.current) {
            map.removeControl(drawControlRef.current);
            drawControlRef.current = null;
        }

        // Remove existing event listeners
        map.off((L as any).Draw.Event.CREATED, handleCreated);
        map.off((L as any).Draw.Event.EDITED, handleEdited);
        map.off((L as any).Draw.Event.DELETED, handleDeleted);

        try {
            const drawOptions = {
                edit: {
                    featureGroup: drawnItemsRef.current!, edit: {
                        selectedPathOptions: {
                            maintainColor: true, opacity: 0.4, weight: 3, dashArray: "10, 10",
                        },
                    }, remove: true,
                }, draw: {
                    polygon: {
                        allowIntersection: false, drawError: {
                            color: "#e1e100", message: "<strong>Error:</strong> Shape edges cannot cross!",
                        }, shapeOptions: {
                            color: selectedColor, weight: 2, fillOpacity: 0.4,
                        },
                    }, rectangle: false as false, polyline: false as false, marker: {}, circle: false as false, circlemarker: false as false,
                },
            };

            // Add draw controls
            const drawControl = new (L as any).Control.Draw(drawOptions);
            drawControlRef.current = drawControl;
            map.addControl(drawControl);

            // Handle draw events
            map.on((L as any).Draw.Event.CREATED, handleCreated);
            map.on((L as any).Draw.Event.EDITED, handleEdited);
            map.on((L as any).Draw.Event.DELETED, handleDeleted);
        } catch (drawError) {
            console.error("Leaflet Draw initialization failed:", drawError);
            setErrorMessage("Drawing tools failed to load. Basic map functionality is available.");
            setShowError(true);
        }
    }, [selectedColor, isInitialized]);

    const handleCreated = (e: any) => {
        const layer = e.layer;
        const type = e.layerType;

        let featureType = "boundary";
        let isRoute = false;

        if (type === "polyline") {
            featureType = "route";
            isRoute = true;
        } else if (type === "marker") {
            featureType = "waypoint";
        }

        // Get the style for this feature type
        const defaultStyle = DEFAULT_COLORS[featureType as keyof typeof DEFAULT_COLORS] || DEFAULT_COLORS.boundary;

        // Set default form data based on feature type
        setFeatureFormData({
            ...initialFeatureFormData,
            type: featureType,
            color: defaultStyle.color,
            fillColor: defaultStyle.fillColor,
            fillOpacity: defaultStyle.fillOpacity,
            weight: defaultStyle.weight,
            dashArray: defaultStyle.dashArray,
            routeType: isRoute ? "custom" : undefined,
        });

        setPendingLayer({layer, type, isRoute});
        setIsEditMode(false);
        setShowFeatureForm(true);
    };

    const resetFeatureForm = () => {
        setFeatureFormData(initialFeatureFormData);
        setShowFeatureForm(false);
        setPendingLayer(null);
        setEditingLayerId(null);
        setIsEditMode(false);

        // Clear Quill editor
        if (quillRef.current) {
            quillRef.current.root.innerHTML = "";
            quillRef.current = null;
        }
    };

    // Delete feature function
    const deleteFeature = useCallback((layerId: string) => {
        if (!drawnItemsRef.current) return;

        drawnItemsRef.current.eachLayer((layer: any) => {
            if (layer._leaflet_id.toString() === layerId) {
                drawnItemsRef.current?.removeLayer(layer);
            }
        });

        updateGeoJSON();
        setSuccessMessage("Feature deleted successfully!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    }, []);

    // Create the edit function using useCallback to maintain reference
    const editFeatureProperties = useCallback((layerId: string) => {
        if (!drawnItemsRef.current) return;

        drawnItemsRef.current.eachLayer((layer: any) => {
            if (layer._leaflet_id && layer._leaflet_id.toString() === layerId) {
                const feature = layer.feature;
                if (feature?.properties) {
                    const currentProps = feature.properties;

                    setFeatureFormData({
                        name: currentProps.name || "",
                        description: currentProps.description || "",
                        type: currentProps.type || "boundary",
                        color: currentProps.color || selectedColor,
                        fillColor: currentProps.fillColor || currentProps.color || selectedColor,
                        fillOpacity: currentProps.fillOpacity || 0.2,
                        weight: currentProps.weight || 2,
                        dashArray: currentProps.dashArray,
                        routeType: currentProps.routeType || "custom",
                        waypoints: currentProps.waypoints ? currentProps.waypoints.map((w: any) => w.name).join(", ") : "",
                        showLabel: currentProps.showLabel !== false,
                        labelText: currentProps.labelText || "",
                        labelSize: currentProps.labelSize || "medium",
                        labelColor: currentProps.labelColor || "#000000",
                        minZoomLabel: currentProps.minZoomLabel || 19,
                        labelLatitude: currentProps.labelLatitude || undefined,
                        labelLongitude: currentProps.labelLongitude || undefined,
                        useCustomPosition: currentProps.useCustomPosition || false,

                        hasMakerPage: currentProps.hasMakerPage || false,
                        makerPageData: currentProps.hasMakerPage && currentProps.makerPageData ? {
                            tenantLogo: currentProps.makerPageData.tenantLogo || "/src/assets/logo.png",
                            category: currentProps.makerPageData.category || "None",
                            location: currentProps.makerPageData.location || "",
                            businessHours: currentProps.makerPageData.businessHours || "",
                            phone: currentProps.makerPageData.phone || "",
                            website: currentProps.makerPageData.website || "",
                            backgroundImage: currentProps.makerPageData.backgroundImage || "/src/assets/default_backgroundimage.JPG",
                            featured: currentProps.makerPageData.featured || false,
                            url: currentProps.makerPageData.url || "",
                        } : {
                            tenantLogo: "/src/assets/logo.png",
                            category: "None",
                            location: "",
                            businessHours: "",
                            phone: "",
                            website: "",
                            backgroundImage: "/src/assets/default_backgroundimage.JPG",
                            featured: false,
                            url: "",
                        },
                    });
                    setEditingLayerId(layerId);
                    setIsEditMode(true);
                    setShowFeatureForm(true);
                }
            }
        });
    }, [selectedColor]);

    // Clean up Quill when form is closed
    useEffect(() => {
        if (!showFeatureForm && quillRef.current) {
            quillRef.current = null;
        }
    }, [showFeatureForm]);

    const handleFeatureFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!drawnItemsRef.current) return;

        const properties = {
            name: featureFormData.name,
            description: featureFormData.description,
            type: featureFormData.type,
            color: featureFormData.color,
            fillColor: featureFormData.fillColor,
            fillOpacity: featureFormData.fillOpacity,
            weight: featureFormData.weight,
            dashArray: featureFormData.dashArray,
            routeType: featureFormData.routeType,
            showLabel: featureFormData.showLabel,
            labelText: featureFormData.labelText,
            labelSize: featureFormData.labelSize,
            labelColor: featureFormData.labelColor,
            minZoomLabel: featureFormData.minZoomLabel,
            useCustomPosition: featureFormData.useCustomPosition,
            labelLatitude: featureFormData.labelLatitude,
            labelLongitude: featureFormData.labelLongitude,
            waypoints: featureFormData.waypoints
                .split(",")
                .map((w) => ({name: w.trim()}))
                .filter((w) => w.name),

            hasMakerPage: featureFormData.hasMakerPage,
            makerPageData: featureFormData.hasMakerPage ? {
                tenantLogo: featureFormData.makerPageData?.tenantLogo || "/src/assets/logo.png",
                category: featureFormData.makerPageData?.category || "None",
                location: featureFormData.makerPageData?.location || "",
                businessHours: featureFormData.makerPageData?.businessHours || "",
                phone: featureFormData.makerPageData?.phone || "",
                website: featureFormData.makerPageData?.website || "",
                backgroundImage: featureFormData.makerPageData?.backgroundImage || "/src/assets/default_backgroundimage.JPG",
                featured: featureFormData.makerPageData?.featured || false,
                url: featureFormData.makerPageData?.url || "",
            } : undefined,
        };
        if (isEditMode && editingLayerId) {
            // Update existing feature
            drawnItemsRef.current.eachLayer((layer: any) => {
                if (layer._leaflet_id.toString() === editingLayerId) {
                    if (layer.feature) {
                        layer.feature.properties = {
                            ...layer.feature.properties, ...properties,
                        };
                    } else {
                        layer.feature = {type: "Feature", properties, geometry: null};
                    }

                    // Update layer styling
                    if (layer.setStyle) {
                        const layerGeoJSON = layer.toGeoJSON ? layer.toGeoJSON() : null;
                        const updatedFeature = {
                            type: "Feature", id: layer._leaflet_id || "default", geometry: layerGeoJSON?.geometry || {
                                type: "Point", coordinates: [0, 0],
                            }, properties, // Use the complete properties object with fillColor
                        };

                        const newStyle = getStyleForFeature(updatedFeature as any);
                        layer.setStyle(newStyle); // Apply the new style including fillColor
                    }
                }
            });
        } else if (pendingLayer) {
            // Add properties to new feature
            pendingLayer.layer.feature = {
                type: "Feature", properties, geometry: null,
            };

            // Add to drawn items
            drawnItemsRef.current.addLayer(pendingLayer.layer);
            bindFeaturePopup(pendingLayer.layer, pendingLayer.layer.feature);

            // Update layer styling
            if (pendingLayer.layer.setStyle) {
                const layerGeoJSON = pendingLayer.layer.toGeoJSON ? pendingLayer.layer.toGeoJSON() : null;
                const newFeature = {
                    type: "Feature", id: "pending", geometry: layerGeoJSON?.geometry || {
                        type: "Point", coordinates: [0, 0],
                    }, properties,
                };

                const newStyle = getStyleForFeature(newFeature as any);
                pendingLayer.layer.setStyle(newStyle);
            }
        }

        updateGeoJSON();
        resetFeatureForm();
        setSuccessMessage("Feature properties saved successfully!");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    const handleFeatureInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const {name, value, type} = e.target;

        // Handle checkbox for hasMakerPage
        if (name === "hasMakerPage") {
            const checked = (e.target as HTMLInputElement).checked;
            setFeatureFormData((prev) => ({
                ...prev, hasMakerPage: checked, // Auto-generate URL when enabling maker page
                makerPageData: {
                    ...prev.makerPageData!,
                    url: checked && prev.name ? generateUrlSlug(prev.name) : prev.makerPageData?.url || "",
                },
            }));
            return;
        }

        // Skip description updates since Quill handles them directly
        if (name === "description") {
            return;
        }

        if (type === "checkbox") {
            const checked = (e.target as HTMLInputElement).checked;
            setFeatureFormData((prev) => ({
                ...prev, [name]: checked,
            }));
        } else if (name === "labelLatitude" || name === "labelLongitude") {
            // Handle coordinate inputs with strict validation
            if (value === "" || value === null) {
                setFeatureFormData((prev) => ({
                    ...prev, [name]: undefined,
                }));
            } else {
                const numericValue = parseFloat(value);
                if (!isNaN(numericValue)) {
                    setFeatureFormData((prev) => ({
                        ...prev, [name]: numericValue,
                    }));
                }
            }
        } else if (name === "minZoomLabel") {
            // Handle zoom level input
            if (value === "" || value === null) {
                setFeatureFormData((prev) => ({
                    ...prev, [name]: 18, // Default value
                }));
            } else {
                const numericValue = parseInt(value);
                if (!isNaN(numericValue) && numericValue >= 15 && numericValue <= 21) {
                    setFeatureFormData((prev) => ({
                        ...prev, [name]: numericValue,
                    }));
                }
            }
        } else if (name === "type") {
            // Handle type change
            const defaultStyle = DEFAULT_COLORS[value as keyof typeof DEFAULT_COLORS] || DEFAULT_COLORS.boundary;

            setFeatureFormData((prev) => ({
                ...prev,
                [name]: value,
                color: defaultStyle.color,
                fillColor: defaultStyle.fillColor,
                fillOpacity: defaultStyle.fillOpacity,
                weight: defaultStyle.weight,
                dashArray: defaultStyle.dashArray,
            }));
        } else {
            setFeatureFormData((prev) => ({
                ...prev, [name]: value,
            }));
        }

        // Update mini map when boundary/color related properties change
        if (featureFormData.useCustomPosition && ["type", "color", "labelText", "labelSize", "labelColor", "name",].includes(name)) {
            // Trigger mini map update after state update
            setTimeout(() => {
                try {
                    setupLabelPositionMap();
                } catch (setupError) {
                    console.error("Error updating mini map:", setupError);
                }
            }, 50);
        }
    };

    // Add URL slug generation function:
    const generateUrlSlug = (name: string): string => {
        return name
            .toLowerCase()
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "-")
            .replace(/--+/g, "-")
            .trim();
    };

    // Auto-generate URL when name changes and maker page is enabled:
    useEffect(() => {
        if (featureFormData.hasMakerPage && featureFormData.name && !isEditMode) {
            const urlSlug = generateUrlSlug(featureFormData.name);
            setFeatureFormData((prev) => ({
                ...prev, makerPageData: {
                    ...prev.makerPageData!, url: urlSlug,
                },
            }));
        }
    }, [featureFormData.name, featureFormData.hasMakerPage, isEditMode]);

    const handleMakerPageInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const {name, value, type} = e.target;
        const checked = type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;

        setFeatureFormData((prev) => ({
            ...prev, makerPageData: {
                ...prev.makerPageData!, [name]: type === "checkbox" ? checked : value,
            },
        }));

        // Auto-update URL when name changes
        if (name === "makerPageName" || (name === "name" && featureFormData.hasMakerPage)) {
            const urlSlug = generateUrlSlug(value);
            setFeatureFormData((prev) => ({
                ...prev, makerPageData: {
                    ...prev.makerPageData!, url: urlSlug,
                },
            }));
        }
    };

    const handleEdited = () => {
        updateGeoJSON();
    };

    const handleDeleted = () => {
        updateGeoJSON();
    };

    useEffect(() => {
        if (featureFormData.hasMakerPage && featureFormData.name && !isEditMode) {
            const urlSlug = generateUrlSlug(featureFormData.name);
            setFeatureFormData((prev) => ({
                ...prev, makerPageData: {
                    ...prev.makerPageData!, url: urlSlug,
                },
            }));
        }
    }, [featureFormData.name, featureFormData.hasMakerPage, isEditMode]);

    const updateGeoJSON = () => {
        try {
            if (!drawnItemsRef.current) {
                console.warn("No drawn items reference available");
                return;
            }

            const features: any[] = [];

            drawnItemsRef.current.eachLayer((layer: any) => {
                try {
                    const layerGeoJSON = layer.toGeoJSON();
                    const props = layer.feature?.properties || {};

                    // Get the feature type and apply appropriate default colors using getStyleForFeature
                    const featureType = props.type || "boundary";

                    // Create a temporary feature to get proper styling
                    const tempFeature = {
                        type: "Feature",
                        id: layer._leaflet_id || Date.now() + Math.random(),
                        geometry: layerGeoJSON.geometry,
                        properties: {
                            ...props, type: featureType,
                        },
                    };

                    // Get the proper style using the utility function
                    const properStyle = getStyleForFeature(tempFeature as any);

                    const feature = {
                        type: "Feature",
                        id: layer._leaflet_id || Date.now() + Math.random(),
                        geometry: layerGeoJSON.geometry,
                        properties: {
                            name: props.name || "Unnamed Feature",
                            description: props.description || "",
                            type: featureType,
                            color: props.color || properStyle.color,
                            fillColor: props.fillColor || properStyle.fillColor,
                            fillOpacity: props.fillOpacity ?? properStyle.fillOpacity,
                            weight: props.weight || properStyle.weight,
                            dashArray: props.dashArray || properStyle.dashArray,
                            isRoute: props.isRoute || false,
                            routeType: props.routeType,
                            waypoints: props.waypoints,
                            showLabel: props.showLabel,
                            labelText: props.labelText,
                            labelSize: props.labelSize,
                            labelColor: props.labelColor,
                            minZoomLabel: props.minZoomLabel,
                            labelLatitude: props.labelLatitude,
                            labelLongitude: props.labelLongitude,
                            useCustomPosition: props.useCustomPosition,
                            hasMakerPage: props.hasMakerPage || false,
                            makerPageData: props.hasMakerPage ? {
                                tenantLogo: props.makerPageData?.tenantLogo || "/src/assets/logo.png",
                                category: props.makerPageData?.category || "None",
                                location: props.makerPageData?.location || "",
                                businessHours: props.makerPageData?.businessHours || "",
                                phone: props.makerPageData?.phone || "",
                                website: props.makerPageData?.website || "",
                                backgroundImage: props.makerPageData?.backgroundImage || "/src/assets/default_backgroundimage.JPG",
                                featured: props.makerPageData?.featured || false,
                                url: props.makerPageData?.url || "",
                            } : undefined,
                        },
                    };

                    features.push(feature);
                } catch (layerError) {
                    console.error("Error processing layer:", layerError);
                }
            });

            const geoJsonData = {
                type: "FeatureCollection", features: features,
            };

            console.log("Generated GeoJSON:", geoJsonData);
            setEditableData(geoJsonData);
        } catch (error) {
            console.error("Error updating GeoJSON:", error);
        }
    };

    const handleSave = async () => {
        if (!editableData) {
            setErrorMessage("No data to save");
            setShowError(true);
            return;
        }

        setIsSaving(true);

        try {
            // Ensure the data is properly structured as a FeatureCollection
            const geoJsonToSave = {
                type: "FeatureCollection",
                features: editableData.features || [],
                name: editableData.name || `Farm Areas - ${new Date().toLocaleDateString()}`,
                description: editableData.description || "Map areas and boundaries with custom labels",
            };

            console.log("Saving GeoJSON data:", geoJsonToSave);

            // Add validation for label properties before saving
            const features = geoJsonToSave.features || [];
            for (let i = 0; i < features.length; i++) {
                const feature = features[i];
                const props = feature.properties;

                // Validate label coordinates if custom position is used
                if (props.useCustomPosition) {
                    if (typeof props.labelLatitude !== "number" || props.labelLatitude < -90 || props.labelLatitude > 90) {
                        throw new Error(`Feature "${props.name}" has invalid latitude for custom label position`);
                    }
                    if (typeof props.labelLongitude !== "number" || props.labelLongitude < -180 || props.labelLongitude > 180) {
                        throw new Error(`Feature "${props.name}" has invalid longitude for custom label position`);
                    }
                }
            }

            let result: any;

            if (savedGeoJsonId) {
                // Update existing
                result = await fetchFromAPI(`geojson-admin/${savedGeoJsonId}`, {
                    method: "PUT", headers: {
                        "Content-Type": "application/json",
                    }, body: JSON.stringify({
                        geoJsonData: geoJsonToSave, // Send as geoJsonData for updates
                    }),
                });
                setSuccessMessage("Areas and boundaries with labels updated successfully!");
            } else {
                // Create new - send the GeoJSON directly for creation
                result = await fetchFromAPI("geojson-admin", {
                    method: "POST", headers: {
                        "Content-Type": "application/json",
                    }, body: JSON.stringify(geoJsonToSave), // Send the FeatureCollection directly
                });

                if (result && typeof result === "object" && "success" in result && "id" in result && result.success && result.id) {
                    setSavedGeoJsonId(result.id);
                }
                setSuccessMessage("Areas and boundaries with labels saved successfully!");
            }

            onSave(geoJsonToSave);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (error) {
            console.error("Error saving GeoJSON data:", error);
            setErrorMessage(error instanceof Error ? error.message : "Failed to save areas and boundaries. Please try again.");
            setShowError(true);
            setTimeout(() => setShowError(false), 5000);
        } finally {
            setIsSaving(false);
        }
    };

    const handleClearAll = () => {
        if (drawnItemsRef.current) {
            drawnItemsRef.current.clearLayers();
            setEditableData({
                type: "FeatureCollection", features: [],
            });
            setSuccessMessage("All features cleared successfully!");
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }
    };

    const handleImport = () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json,.geojson";

        input.onchange = (event) => {
            const file = (event.target as HTMLInputElement).files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const content = e.target?.result as string;
                        console.log("Imported file content:", content);

                        const importedData = JSON.parse(content);
                        console.log("Parsed imported data:", importedData);

                        // Validate the imported data structure
                        if (!importedData || typeof importedData !== "object") {
                            throw new Error("Invalid file format: not a JSON object");
                        }

                        let geoJsonData;

                        // Handle different possible structures
                        if (importedData.type === "FeatureCollection" && Array.isArray(importedData.features)) {
                            geoJsonData = importedData;
                        } else if (importedData.data && importedData.data.type === "FeatureCollection") {
                            geoJsonData = importedData.data;
                        } else if (importedData.geoJsonData && importedData.geoJsonData.type === "FeatureCollection") {
                            geoJsonData = importedData.geoJsonData;
                        } else {
                            throw new Error("Invalid GeoJSON format: must be a FeatureCollection or contain one");
                        }

                        console.log("Processing GeoJSON:", geoJsonData);

                        if (!Array.isArray(geoJsonData.features)) {
                            throw new Error("Invalid GeoJSON: features must be an array");
                        }

                        // Ensure all features have proper structure and add missing label properties
                        geoJsonData.features = geoJsonData.features.map((feature: any, index: number) => {
                            if (!feature.properties) {
                                feature.properties = {};
                            }

                            // Add default label properties if missing
                            const props = feature.properties;
                            if (props.showLabel === undefined) props.showLabel = true;
                            if (!props.labelSize) props.labelSize = "medium";
                            if (!props.labelColor) props.labelColor = "#000000";

                            if (!props.minZoomLabel) props.minZoomLabel = 19;
                            if (props.useCustomPosition === undefined) props.useCustomPosition = false;
                            if (!props.name) props.name = `Imported Feature ${index + 1}`;
                            if (!props.type) props.type = "general";
                            if (!props.color) props.color = selectedColor;

                            return feature;
                        });

                        setEditableData(geoJsonData);

                        // Clear existing layers and add imported data
                        if (drawnItemsRef.current) {
                            drawnItemsRef.current.clearLayers();

                            geoJsonData.features.forEach((feature: any) => {
                                try {
                                    const layer = L.geoJSON(feature, {
                                        style: () => ({
                                            color: feature.properties?.color || selectedColor,
                                            weight: 2,
                                            fillOpacity: 0.4,
                                        }),
                                    }).getLayers()[0];

                                    if (layer) {
                                        (layer as any).feature = feature;
                                        drawnItemsRef.current?.addLayer(layer);
                                    }
                                } catch (layerError) {
                                    console.warn("Error creating layer for feature:", feature, layerError);
                                }
                            });
                        }

                        setSuccessMessage(`Successfully imported ${geoJsonData.features.length} features`);
                        setShowSuccess(true);
                        setTimeout(() => setShowSuccess(false), 3000);
                    } catch (error) {
                        console.error("Import error:", error);
                        setErrorMessage(error instanceof Error ? `Import failed: ${error.message}` : "Failed to import GeoJSON file");
                        setShowError(true);
                        setTimeout(() => setShowError(false), 5000);
                    }
                };
                reader.readAsText(file);
            }
        };

        input.click();
    };

    const handleExport = () => {
        if (editableData) {
            const blob = new Blob([JSON.stringify(editableData, null, 2)], {
                type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "farm-areas-and-routes.geojson";
            a.click();
            URL.revokeObjectURL(url);

            setSuccessMessage("GeoJSON file exported successfully!");
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        }
    };

    // New helper functions
    const getCentroidFromLayer = () => {
        try {
            // Try to get centroid from pending layer
            if (pendingLayer?.layer) {
                try {
                    if (typeof pendingLayer.layer.getBounds === "function") {
                        const bounds = pendingLayer.layer.getBounds();
                        if (bounds && bounds.isValid && bounds.isValid()) {
                            const center = bounds.getCenter();
                            if (center && typeof center.lat === "number" && typeof center.lng === "number" && !isNaN(center.lat) && !isNaN(center.lng)) {
                                return {lat: center.lat, lng: center.lng};
                            }
                        }
                    } else if (typeof pendingLayer.layer.getLatLng === "function") {
                        // Handle point features
                        const latLng = pendingLayer.layer.getLatLng();
                        if (latLng && typeof latLng.lat === "number" && typeof latLng.lng === "number" && !isNaN(latLng.lat) && !isNaN(latLng.lng)) {
                            return {lat: latLng.lat, lng: latLng.lng};
                        }
                    }
                } catch (pendingError) {
                    console.warn("Error getting bounds from pending layer:", pendingError);
                }
            }

            // Try to get centroid from editing layer
            if (editingLayerId && drawnItemsRef.current) {
                let layerCenter: { lat: number; lng: number } | null = null;

                drawnItemsRef.current.eachLayer((layer: any) => {
                    if (layer._leaflet_id.toString() === editingLayerId) {
                        try {
                            if (typeof layer.getBounds === "function") {
                                const bounds = layer.getBounds();
                                if (bounds && bounds.isValid && bounds.isValid()) {
                                    const center = bounds.getCenter();
                                    if (center && typeof center.lat === "number" && typeof center.lng === "number" && !isNaN(center.lat) && !isNaN(center.lng)) {
                                        layerCenter = {lat: center.lat, lng: center.lng};
                                    }
                                }
                            } else if (typeof layer.getLatLng === "function") {
                                const latLng = layer.getLatLng();
                                if (latLng && typeof latLng.lat === "number" && typeof latLng.lng === "number" && !isNaN(latLng.lat) && !isNaN(latLng.lng)) {
                                    layerCenter = {lat: latLng.lat, lng: latLng.lng};
                                }
                            }
                        } catch (layerError) {
                            console.warn("Error getting bounds from editing layer:", layerError);
                        }
                    }
                });

                if (layerCenter) {
                    return layerCenter;
                }
            }

            // Fallback to map center
            if (mapRef.current) {
                try {
                    const center = mapRef.current.getCenter();
                    if (center && typeof center.lat === "number" && typeof center.lng === "number" && !isNaN(center.lat) && !isNaN(center.lng)) {
                        return {lat: center.lat, lng: center.lng};
                    }
                } catch (mapCenterError) {
                    console.warn("Error getting map center:", mapCenterError);
                }
            }

            // Ultimate fallback
            return {lat: -28.6358, lng: 153.5536};
        } catch (error) {
            console.error("Error calculating centroid:", error);
            return {lat: -28.6358, lng: 153.5536};
        }
    };
    // Add mini map setup
    const setupLabelPositionMap = () => {
        const miniMapContainer = document.getElementById("label-position-map");
        if (!miniMapContainer || !mapRef.current) {
            console.warn("Mini map container not found or main map not initialized");
            return null;
        }

        // Clear existing mini map completely
        miniMapContainer.innerHTML = "";

        // Ensure the container has proper dimensions and is visible
        miniMapContainer.style.height = "300px";
        miniMapContainer.style.width = "100%";
        miniMapContainer.style.position = "relative";

        try {
            setTimeout(() => {
                try {
                    // Check if map is already initialized and clean it up first
                    if ((miniMapContainer as any)._leaflet_id) {
                        try {
                            const existingMap = (miniMapContainer as any)._leaflet_map;
                            if (existingMap && existingMap.remove) {
                                existingMap.remove();
                            }
                            miniMapContainer.innerHTML = "";
                            delete (miniMapContainer as any)._leaflet_id;
                            delete (miniMapContainer as any)._leaflet_map;
                        } catch (cleanupError) {
                            console.warn("Error cleaning up existing mini map:", cleanupError);
                            miniMapContainer.innerHTML = "";
                            delete (miniMapContainer as any)._leaflet_id;
                            delete (miniMapContainer as any)._leaflet_map;
                        }
                    }

                    // Create mini map with explicit configuration
                    const miniMap = L.map(miniMapContainer, {
                        zoom: 20,
                        minZoom: 18,
                        maxZoom: 21,
                        center: [-28.6358, 153.5536],
                        zoomControl: true,
                        dragging: true,
                        crs: L.CRS.EPSG3857,
                        worldCopyJump: false,
                    });

                    // Store reference for cleanup
                    (miniMapContainer as any)._leaflet_map = miniMap;

                    // Add base layer with error handling
                    const tileLayer = L.tileLayer("https://tile.openstreetmap.bzh/ca/{z}/{x}/{y}.png", {
                        minNativeZoom: 0,
                        maxNativeZoom: 19,
                        maxZoom: 21,
                        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, Tiles courtesy of <a href="https://www.openstreetmap.cat" target="_blank">Breton OpenStreetMap Team</a>',
                        errorTileUrl: "/src/assets/fallbackTile.png",
                    });

                    tileLayer.addTo(miniMap);

                    // CREATE A NEW OVERLAY INSTANCE FOR THE MINI MAP
                    // Don't reuse the main map's overlay to avoid conflicts
                    try {
                        // Create a separate overlay instance for the mini map
                        const miniMapOverlay = L.imageOverlay("/src/assets/overlayMap-Big.png", [[-28.631715, 153.54945], [-28.637103, 153.562275],], {});
                        miniMapOverlay.addTo(miniMap);
                    } catch (overlayError) {
                        console.warn("Could not add overlay to mini map:", overlayError);
                    }

                    // Force the map to invalidate size after a delay
                    setTimeout(() => {
                        try {
                            miniMap.invalidateSize();
                        } catch (sizeError) {
                            console.warn("Error invalidating mini map size:", sizeError);
                        }
                    }, 50);

                    // Get feature bounds with better error handling
                    let featureBounds: L.LatLngBounds | null = null;
                    let featureCenter: L.LatLng = L.latLng(0, 0);

                    try {
                        // Try to get bounds from pending layer
                        if (pendingLayer?.layer && typeof pendingLayer.layer.getBounds === "function") {
                            try {
                                const bounds = pendingLayer.layer.getBounds();
                                if (bounds && bounds.isValid && bounds.isValid()) {
                                    featureBounds = bounds;
                                }
                            } catch (boundsError) {
                                console.warn("Error getting pending layer bounds:", boundsError);
                            }
                        }

                        // Try to get bounds from editing layer
                        if (!featureBounds && editingLayerId && drawnItemsRef.current) {
                            drawnItemsRef.current.eachLayer((layer: any) => {
                                if (layer._leaflet_id.toString() === editingLayerId) {
                                    try {
                                        if (typeof layer.getBounds === "function") {
                                            const bounds = layer.getBounds();
                                            if (bounds && bounds.isValid && bounds.isValid()) {
                                                featureBounds = bounds;
                                            }
                                        } else if (typeof layer.getLatLng === "function") {
                                            const latLng = layer.getLatLng();
                                            if (latLng && typeof latLng.lat === "number" && typeof latLng.lng === "number") {
                                                featureCenter = latLng;
                                            }
                                        }
                                    } catch (layerBoundsError) {
                                        console.warn("Error getting editing layer bounds:", layerBoundsError);
                                    }
                                }
                            });
                        }

                        // Set the map view based on what we found
                        if (featureBounds && featureBounds.isValid()) {
                            try {
                                miniMap.fitBounds(featureBounds, {
                                    padding: [20, 20], maxZoom: 19,
                                });
                            } catch (fitBoundsError) {
                                console.warn("Error fitting bounds:", fitBoundsError);
                                const center = featureBounds.getCenter();
                                miniMap.setView([center.lat, center.lng]);
                            }
                        } else if (featureCenter) {
                            miniMap.setView([featureCenter.lat, featureCenter.lng]);
                        } else {
                            miniMap.setView([-28.6358, 153.5536]);
                        }
                    } catch (viewError) {
                        console.error("Error setting mini map view:", viewError);
                        miniMap.setView([-28.6358, 153.5536]);
                    }

                    // Add feature overlay with error handling
                    try {
                        if (pendingLayer?.layer && typeof pendingLayer.layer.toGeoJSON === "function") {
                            try {
                                const geoJsonData = pendingLayer.layer.toGeoJSON();
                                if (geoJsonData && geoJsonData.geometry) {
                                    // Use the current form color and get style for the type
                                    const currentColor = featureFormData.color || "#22a6b3";
                                    const featureStyle = getStyleForFeature({
                                        type: "Feature", id: "pending", geometry: geoJsonData.geometry, properties: {
                                            name: featureFormData.name, type: featureFormData.type, color: currentColor,
                                        },
                                    });

                                    L.geoJSON(geoJsonData, {style: () => featureStyle}).addTo(miniMap);
                                }
                            } catch (geoJsonError) {
                                console.warn("Error adding pending layer to mini map:", geoJsonError);
                            }
                        } else if (editingLayerId && drawnItemsRef.current) {
                            drawnItemsRef.current.eachLayer((layer: any) => {
                                if (layer._leaflet_id && layer._leaflet_id.toString() === editingLayerId) {
                                    try {
                                        if (typeof layer.toGeoJSON === "function") {
                                            const geoJsonData = layer.toGeoJSON();
                                            if (geoJsonData && geoJsonData.geometry) {
                                                // Use the current form color and get style for the type
                                                const currentColor = featureFormData.color || "#22a6b3";
                                                const featureStyle = getStyleForFeature({
                                                    type: "Feature",
                                                    id: editingLayerId,
                                                    geometry: geoJsonData.geometry,
                                                    properties: {
                                                        name: featureFormData.name,
                                                        type: featureFormData.type,
                                                        color: currentColor,
                                                    },
                                                });

                                                L.geoJSON(geoJsonData, {
                                                    style: () => featureStyle,
                                                }).addTo(miniMap);
                                            }
                                        }
                                    } catch (layerGeoJsonError) {
                                        console.warn("Error adding editing layer to mini map:", layerGeoJsonError);
                                    }
                                }
                            });
                        }
                    } catch (overlayError) {
                        console.warn("Error adding feature overlay to mini map:", overlayError);
                    }
                    // Label marker and preview management
                    let labelMarker: L.Marker | null = null;
                    let labelPreview: L.Marker | null = null;

                    const updateLabelMarkerAndPreview = (lat: number, lng: number) => {
                        if (!miniMap || typeof lat !== "number" || typeof lng !== "number" || isNaN(lat) || isNaN(lng)) {
                            console.warn("Invalid coordinates for label marker:", lat, lng);
                            return;
                        }

                        try {
                            const markerLatLng = L.latLng(lat, lng);

                            // Update position marker (red dot)
                            if (labelMarker) {
                                labelMarker.setLatLng(markerLatLng);
                            } else {
                                labelMarker = L.marker(markerLatLng, {
                                    icon: L.divIcon({
                                        className: "geojson-text-label",
                                        html: `<div class="mapTooltip ${featureFormData.labelSize} admin-label" style="
                  color: ${featureFormData.labelColor} !important; 
                ">${featureFormData.labelText}</div>`,
                                        iconSize: [1, 1],
                                    }), draggable: true,
                                });

                                labelMarker.addTo(miniMap);

                                labelMarker.on("dragend", (e) => {
                                    try {
                                        const pos = e.target.getLatLng();
                                        if (pos && typeof pos.lat === "number" && typeof pos.lng === "number") {
                                            setFeatureFormData((prev) => ({
                                                ...prev, labelLatitude: pos.lat, labelLongitude: pos.lng,
                                            }));
                                            // Update preview when marker is dragged
                                            updateLabelPreview(pos.lat, pos.lng);
                                        }
                                    } catch (dragError) {
                                        console.error("Error handling marker drag:", dragError);
                                    }
                                });
                            }

                            // Update label preview
                            updateLabelPreview(lat, lng);
                        } catch (markerError) {
                            console.error("Error creating/updating label marker:", markerError);
                        }
                    };

                    const updateLabelPreview = (lat: number, lng: number) => {
                        try {
                            const markerLatLng = L.latLng(lat, lng);

                            // Get current label settings
                            const labelText = featureFormData.labelText || featureFormData.name || "Sample Label";
                            const labelSize = featureFormData.labelSize || "medium";
                            const labelColor = featureFormData.labelColor || "#000000";

                            // Create/update label preview
                            if (labelPreview) {
                                labelPreview.setLatLng(markerLatLng);
                                // Update the HTML content
                                const previewIcon = L.divIcon({
                                    className: "geojson-text-label", html: `<div class="mapTooltip ${labelSize} admin-label" style="
                color: ${labelColor} !important; 
                  ">${labelText}</div>`, iconSize: [1, 1], iconAnchor: [0.5, 0.5],
                                });
                                labelPreview.setIcon(previewIcon);
                            } else {
                                labelPreview = L.marker(markerLatLng, {
                                    icon: L.divIcon({
                                        className: "geojson-text-label", html: `<div class="mapTooltip ${labelSize} admin-label" style="
                  color: ${labelColor} !important; 
                ">${labelText}</div>`, iconSize: [1, 1], iconAnchor: [0.5, 0.5],
                                    }), interactive: false,
                                });

                                labelPreview.addTo(miniMap);
                            }
                        } catch (previewError) {
                            console.error("Error creating/updating label preview:", previewError);
                        }
                    };

                    // Set initial marker position and preview
                    try {
                        const currentLat = featureFormData.labelLatitude;
                        const currentLng = featureFormData.labelLongitude;

                        if (typeof currentLat === "number" && typeof currentLng === "number" && !isNaN(currentLat) && !isNaN(currentLng)) {
                            updateLabelMarkerAndPreview(currentLat, currentLng);
                        } else {
                            // Use feature bounds center or fallback
                            let centerLat = -28.6358;
                            let centerLng = 153.5536;

                            if (featureBounds && featureBounds.isValid()) {
                                const center = featureBounds.getCenter();
                                centerLat = center.lat;
                                centerLng = center.lng;
                            } else if (featureCenter) {
                                centerLat = featureCenter.lat;
                                centerLng = featureCenter.lng;
                            }

                            updateLabelMarkerAndPreview(centerLat, centerLng);
                            setFeatureFormData((prev) => ({
                                ...prev, labelLatitude: centerLat, labelLongitude: centerLng,
                            }));
                        }
                    } catch (initialMarkerError) {
                        console.error("Error setting initial marker position:", initialMarkerError);
                    }

                    // Handle map clicks
                    miniMap.on("click", (e: L.LeafletMouseEvent) => {
                        try {
                            if (e.latlng && typeof e.latlng.lat === "number" && typeof e.latlng.lng === "number") {
                                updateLabelMarkerAndPreview(e.latlng.lat, e.latlng.lng);
                                setFeatureFormData((prev) => ({
                                    ...prev, labelLatitude: e.latlng.lat, labelLongitude: e.latlng.lng,
                                }));
                            }
                        } catch (clickError) {
                            console.error("Error handling mini map click:", clickError);
                        }
                    });

                    // Store reference to update function for external updates
                    (miniMap as any)._updateLabelPreview = updateLabelPreview;

                    return miniMap;
                } catch (initError) {
                    console.error("Failed to initialize mini map:", initError);

                    // Show fallback message
                    miniMapContainer.innerHTML = `
        <div style="height: 300px; display: flex; align-items: center; justify-content: center; background: #f8f9fa; border: 1px dashed #dee2e6; border-radius: 0.375rem;">
          <div class="text-center text-muted">
            <i class="bi bi-exclamation-triangle mb-2" style="font-size: 2rem;"></i><br>
            <small><strong>Mini map unavailable</strong><br>Please use coordinate inputs above</small>
          </div>
        </div>
          `;
                    return null;
                }
            }, 100);
        } catch (error) {
            console.error("Setup error:", error);

            // Show error message in container
            miniMapContainer.innerHTML = `
        <div style="height: 300px; display: flex; align-items: center; justify-content: center; background: #f8f9fa; border: 1px dashed #dee2e6; border-radius: 0.375rem;">
          <div class="text-center text-muted">
            <i class="bi bi-exclamation-triangle mb-2" style="font-size: 2rem;"></i><br>
            <small><strong>Map initialization failed</strong><br>Please use coordinate inputs above</small>
          </div>
        </div>
      `;
            return null;
        }
    };

    return (<div className="geojson-editor">
        {/* Success Alert */}
        {showSuccess && (<div
            className="alert alert-success alert-dismissible fade show"
            role="alert"
        >
            <i className="bi bi-check-circle me-2"></i>
            {successMessage}
            <button
                type="button"
                className="btn-close"
                onClick={() => setShowSuccess(false)}
                aria-label="Close"
            ></button>
        </div>)}

        {/* Error Alert */}
        {showError && (<div
            className="alert alert-danger alert-dismissible fade show"
            role="alert"
        >
            <i className="bi bi-exclamation-triangle me-2"></i>
            {errorMessage}
            <button
                type="button"
                className="btn-close"
                onClick={() => setShowError(false)}
                aria-label="Close"
            ></button>
        </div>)}

        {/* Feature Properties Form */}
        {showFeatureForm && (<div className="card mb-4">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                    {isEditMode ? "Edit Feature Properties" : "Add Feature Properties"}
                </h5>
                <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={resetFeatureForm}
                ></button>
            </div>
            <div className="card-body">
                <form onSubmit={handleFeatureFormSubmit}>
                    <div className="row mb-3">
                        <div className="col-md-6">
                            <label htmlFor="name" className="form-label">
                                Name
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                id="name"
                                name="name"
                                value={featureFormData.name}
                                onChange={handleFeatureInputChange}
                                required
                                placeholder="Enter feature name"
                            />
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="type" className="form-label">
                                Type
                            </label>
                            <select
                                className="form-select"
                                id="type"
                                name="type"
                                value={featureFormData.type}
                                onChange={handleFeatureInputChange}
                                required
                            >
                                {typeOptions.map((option) => (<option key={option.value} value={option.value}>
                                    {option.label}
                                </option>))}
                            </select>
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Description</label>
                        <div
                            ref={quillContainerRef}
                            style={{
                                minHeight: "120px",
                                backgroundColor: "white",
                                border: "1px solid #ced4da",
                                borderRadius: "0.375rem",
                            }}
                        />
                        <small className="text-muted">
                            Use the toolbar above to format your description text.
                        </small>
                    </div>

                    <div className="row mb-3">
                        {(featureFormData.type === "route" || pendingLayer?.isRoute) && (
                            <div className="col-md-6">
                                <label htmlFor="routeType" className="form-label">
                                    Route Type
                                </label>
                                <select
                                    className="form-select"
                                    id="routeType"
                                    name="routeType"
                                    value={featureFormData.routeType || "custom"}
                                    onChange={handleFeatureInputChange}
                                >
                                    {routeTypeOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>))}
                                </select>
                            </div>)}
                    </div>

                    {/* NEW MAKER PAGE SECTION */}
                    <hr className="my-4"/>
                    <h6 className="mb-3">
                        <i className="bi bi-shop me-2"></i>
                        Maker Page Settings
                    </h6>

                    <div className="mb-3 form-check">
                        <input
                            type="checkbox"
                            className="form-check-input"
                            id="hasMakerPage"
                            name="hasMakerPage"
                            checked={featureFormData.hasMakerPage}
                            onChange={handleFeatureInputChange}
                        />
                        <label className="form-check-label" htmlFor="hasMakerPage">
                            <strong>
                                Create a dedicated page for this zone in the Makers
                                directory
                            </strong>
                        </label>
                        <div className="form-text">
                            When enabled, this zone will appear as a business/maker with
                            its own page that visitors can browse.
                        </div>
                    </div>

                    {featureFormData.hasMakerPage && (
                        <div className="ms-4 border-start border-3 border-primary ps-3">
                            <h6 className="text-primary mb-3">Maker Page Details</h6>

                            {/* Name and URL */}
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="makerPageName" className="form-label">
                                        Business/Maker Name
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="makerPageName"
                                        value={featureFormData.name}
                                        onChange={(e) => {
                                            setFeatureFormData((prev) => ({
                                                ...prev, name: e.target.value,
                                            }));
                                        }}
                                        placeholder="This will use the zone name"
                                        required
                                    />
                                    <small className="text-muted">
                                        This will be used as the business name in the Makers
                                        directory
                                    </small>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="makerPageUrl" className="form-label">
                                        URL Slug
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="makerPageUrl"
                                        name="url"
                                        value={featureFormData.makerPageData?.url || ""}
                                        onChange={handleMakerPageInputChange}
                                        placeholder="auto-generated-from-name"
                                        required={featureFormData.hasMakerPage}
                                    />
                                    <small className="text-muted">
                                        Used in the URL: /makers/
                                        {featureFormData.makerPageData?.url || "your-zone-name"}
                                    </small>
                                </div>
                            </div>

                            {/* Category and Location */}
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="makerPageCategory" className="form-label">
                                        Category
                                    </label>
                                    <select
                                        className="form-select"
                                        id="makerPageCategory"
                                        name="category"
                                        value={featureFormData.makerPageData?.category || "None"}
                                        onChange={handleMakerPageInputChange}
                                        required={featureFormData.hasMakerPage}
                                    >
                                        {categoryOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="makerPageLocation" className="form-label">
                                        Location Description
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="makerPageLocation"
                                        name="location"
                                        value={featureFormData.makerPageData?.location || ""}
                                        onChange={handleMakerPageInputChange}
                                        placeholder="e.g., North Paddock, Building 3"
                                        required={featureFormData.hasMakerPage}
                                    />
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="makerPageHours" className="form-label">
                                        Business Hours{" "}
                                        <span className="text-muted">(optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="makerPageHours"
                                        name="businessHours"
                                        value={featureFormData.makerPageData?.businessHours || ""}
                                        onChange={handleMakerPageInputChange}
                                        placeholder="Mon-Fri: 9am-5pm, Sat-Sun: 10am-4pm"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="makerPagePhone" className="form-label">
                                        Phone <span className="text-muted">(optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="makerPagePhone"
                                        name="phone"
                                        value={featureFormData.makerPageData?.phone || ""}
                                        onChange={handleMakerPageInputChange}
                                        placeholder="+61 123 456 789"
                                    />
                                </div>
                            </div>

                            {/* Website */}
                            <div className="mb-3">
                                <label htmlFor="makerPageWebsite" className="form-label">
                                    Website/Contact Link{" "}
                                    <span className="text-muted">(optional)</span>
                                </label>
                                <input
                                    type="url"
                                    className="form-control"
                                    id="makerPageWebsite"
                                    name="website"
                                    value={featureFormData.makerPageData?.website || ""}
                                    onChange={handleMakerPageInputChange}
                                    placeholder="https://example.com or mailto:contact@example.com"
                                />
                                <small className="text-muted">
                                    If left empty, visitors will only see the description (no
                                    contact button).
                                </small>
                            </div>

                            {/* Images */}
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="makerPageLogo" className="form-label">
                                        Logo URL
                                    </label>
                                    <input
                                        type="url"
                                        className="form-control"
                                        id="makerPageLogo"
                                        name="tenantLogo"
                                        value={featureFormData.makerPageData?.tenantLogo || ""}
                                        onChange={handleMakerPageInputChange}
                                        placeholder="https://example.com/logo.jpg"
                                        required={featureFormData.hasMakerPage}
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label
                                        htmlFor="makerPageBackground"
                                        className="form-label"
                                    >
                                        Background Image URL
                                    </label>
                                    <input
                                        type="url"
                                        className="form-control"
                                        id="makerPageBackground"
                                        name="backgroundImage"
                                        value={featureFormData.makerPageData?.backgroundImage || ""}
                                        onChange={handleMakerPageInputChange}
                                        placeholder="https://example.com/background.jpg"
                                        required={featureFormData.hasMakerPage}
                                    />
                                </div>
                            </div>

                            {/* Featured Checkbox */}
                            <div className="mb-3 form-check">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    id="makerPageFeatured"
                                    name="featured"
                                    checked={featureFormData.makerPageData?.featured || false}
                                    onChange={(e) => {
                                        setFeatureFormData((prev) => ({
                                            ...prev, makerPageData: {
                                                ...prev.makerPageData!, featured: e.target.checked,
                                            },
                                        }));
                                    }}
                                />
                                <label
                                    className="form-check-label"
                                    htmlFor="makerPageFeatured"
                                >
                                    Featured in Makers directory
                                </label>
                            </div>

                            <div className="alert alert-info">
                                <i className="bi bi-info-circle me-2"></i>
                                <strong>Note:</strong> The description from the zone will be
                                used as the maker page description. Make sure to write a
                                comprehensive description above that works for both the map
                                popup and the maker page.
                            </div>
                        </div>)}

                    {/* NEW LABEL SETTINGS SECTION */}
                    <hr className="my-4"/>
                    <h6 className="mb-3">
                        <i className="bi bi-tag me-2"></i>
                        Text Label Settings
                    </h6>

                    <div className="mb-3 form-check">
                        <input
                            type="checkbox"
                            className="form-check-input"
                            id="showLabel"
                            name="showLabel"
                            checked={featureFormData.showLabel}
                            onChange={handleFeatureInputChange}
                        />
                        <label className="form-check-label" htmlFor="showLabel">
                            Show text label on map
                        </label>
                    </div>

                    {featureFormData.showLabel && (<>
                        <div className="row mb-3">
                            <div className="col-md-6">
                                <label htmlFor="labelText" className="form-label">
                                    Label Text
                                    <small className="text-muted">
                                        {" "}
                                        (leave empty to use feature name)
                                    </small>
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="labelText"
                                    name="labelText"
                                    value={featureFormData.labelText}
                                    onChange={handleFeatureInputChange}
                                    placeholder="Custom label text..."
                                />
                            </div>
                            <div className="col-md-6">
                                <label htmlFor="labelSize" className="form-label">
                                    Label Size
                                </label>
                                <select
                                    className="form-select"
                                    id="labelSize"
                                    name="labelSize"
                                    value={featureFormData.labelSize}
                                    onChange={handleFeatureInputChange}
                                >
                                    <option value="small">Small</option>
                                    <option value="medium">Medium</option>
                                    <option value="large">Large</option>
                                </select>
                            </div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-4">
                                <label htmlFor="labelColor" className="form-label">
                                    Text Color
                                </label>

                                <select
                                    className="form-select"
                                    id="labelColor"
                                    name="labelColor"
                                    value={featureFormData.labelColor}
                                    onChange={handleFeatureInputChange}
                                >
                                    <option value="#383635">
                                        <div
                                            className=""
                                            style={{
                                                backgroundColor: "#383635",
                                                width: "1em",
                                                height: "1em",
                                                display: "inline-block",
                                                marginRight: "0.5em",
                                            }}
                                        ></div>
                                        Stone
                                    </option>
                                    <option value="#f7edc7">
                                        <div
                                            className=""
                                            style={{
                                                backgroundColor: "#f7edc7",
                                                width: "1em",
                                                height: "1em",
                                                display: "inline-block",
                                                marginRight: "0.5em",
                                            }}
                                        ></div>
                                        Cream
                                    </option>
                                    <option value="#5e7052">
                                        <div
                                            className=""
                                            style={{
                                                backgroundColor: "#5e7052",
                                                width: "1em",
                                                height: "1em",
                                                display: "inline-block",
                                                marginRight: "0.5em",
                                            }}
                                        ></div>
                                        Fields
                                    </option>
                                    <option value="#c46929">
                                        <div
                                            className=""
                                            style={{
                                                backgroundColor: "#c46929",
                                                width: "1em",
                                                height: "1em",
                                                display: "inline-block",
                                                marginRight: "0.5em",
                                            }}
                                        ></div>
                                        Ochre
                                    </option>
                                    <option value="#783d1a">
                                        <div
                                            className=""
                                            style={{
                                                backgroundColor: "#783d1a",
                                                width: "1em",
                                                height: "1em",
                                                display: "inline-block",
                                                marginRight: "0.5em",
                                            }}
                                        ></div>
                                        Compost
                                    </option>
                                    <option value="#FFCC24">
                                        <div
                                            className=""
                                            style={{
                                                backgroundColor: "#FFCC24",
                                                width: "1em",
                                                height: "1em",
                                                display: "inline-block",
                                                marginRight: "0.5em",
                                            }}
                                        ></div>
                                        Sunflower
                                    </option>
                                </select>
                            </div>

                            <div className="col-md-4">
                                <label htmlFor="minZoomLabel" className="form-label">
                                    Min Zoom Level
                                    <small className="text-muted">
                                        {" "}
                                        (Labels show at this zoom+)
                                    </small>
                                </label>
                                <input
                                    type="number"
                                    className="form-control"
                                    id="minZoomLabel"
                                    name="minZoomLabel"
                                    min="15"
                                    max="21"
                                    value={featureFormData.minZoomLabel}
                                    onChange={handleFeatureInputChange}
                                />
                            </div>
                        </div>

                        {/* NEW LABEL POSITION SECTION */}
                        <hr className="my-3"/>
                        <h6 className="mb-3">
                            <i className="bi bi-geo-alt me-2"></i>
                            Label Position
                        </h6>

                        <div className="mb-3 form-check">
                            <input
                                type="checkbox"
                                className="form-check-input"
                                id="useCustomPosition"
                                name="useCustomPosition"
                                checked={featureFormData.useCustomPosition}
                                onChange={(e) => {
                                    const checked = e.target.checked;
                                    if (checked) {
                                        // Get centroid when enabling custom position
                                        try {
                                            const centroid = getCentroidFromLayer();
                                            if (centroid && typeof centroid.lat === "number" && typeof centroid.lng === "number") {
                                                setFeatureFormData((prev) => ({
                                                    ...prev,
                                                    useCustomPosition: checked,
                                                    labelLatitude: centroid.lat,
                                                    labelLongitude: centroid.lng,
                                                }));
                                            } else {
                                                // Fallback to default coordinates
                                                setFeatureFormData((prev) => ({
                                                    ...prev,
                                                    useCustomPosition: checked,
                                                    labelLatitude: -28.6358,
                                                    labelLongitude: 153.5536,
                                                }));
                                            }
                                        } catch (centroidError) {
                                            console.error("Error getting centroid:", centroidError);
                                            setFeatureFormData((prev) => ({
                                                ...prev,
                                                useCustomPosition: checked,
                                                labelLatitude: -28.6358,
                                                labelLongitude: 153.5536,
                                            }));
                                        }
                                    } else {
                                        // Clear coordinates when disabling custom position
                                        setFeatureFormData((prev) => ({
                                            ...prev,
                                            useCustomPosition: checked,
                                            labelLatitude: undefined,
                                            labelLongitude: undefined,
                                        }));
                                    }
                                }}
                            />
                            <label
                                className="form-check-label"
                                htmlFor="useCustomPosition"
                            >
                                Use custom label position (instead of automatic center)
                            </label>
                        </div>

                        {featureFormData.useCustomPosition && (<>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="labelLatitude" className="form-label">
                                        Label Latitude
                                    </label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        className="form-control"
                                        id="labelLatitude"
                                        name="labelLatitude"
                                        value={featureFormData.labelLatitude || ""}
                                        onChange={handleFeatureInputChange}
                                        placeholder="-28.635784"
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label
                                        htmlFor="labelLongitude"
                                        className="form-label"
                                    >
                                        Label Longitude
                                    </label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        className="form-control"
                                        id="labelLongitude"
                                        name="labelLongitude"
                                        value={featureFormData.labelLongitude || ""}
                                        onChange={handleFeatureInputChange}
                                        placeholder="153.553559"
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <div className="row">
                                    <div className="col-md-8">
                                        <div className="alert alert-info">
                                            <small>
                                                <i className="bi bi-info-circle me-1"></i>
                                                <strong>Tip:</strong> You can click on the map
                                                below to set the label position, or enter
                                                coordinates manually above.
                                            </small>
                                        </div>
                                    </div>
                                    <div className="col-md-4">
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary btn-sm w-100"
                                            onClick={() => {
                                                const centroid = getCentroidFromLayer();
                                                if (centroid) {
                                                    setFeatureFormData((prev) => ({
                                                        ...prev,
                                                        labelLatitude: centroid.lat,
                                                        labelLongitude: centroid.lng,
                                                    }));
                                                }
                                            }}
                                        >
                                            <i className="bi bi-bullseye me-1"></i>
                                            Reset to Center
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Mini Map for Label Position */}
                            <div className="mb-3">
                                <label className="form-label">
                                    <i className="bi bi-eye me-1"></i>
                                    Label Position & Preview:
                                </label>
                                <div className="position-relative">
                                    <div
                                        id="label-position-map"
                                        style={{
                                            height: "300px",
                                            width: "100%",
                                            border: "1px solid #dee2e6",
                                            borderRadius: "0.375rem",
                                        }}
                                    ></div>
                                    <div
                                        className="position-absolute top-0 end-0 m-2 px-2 py-1 bg-dark text-white rounded"
                                        style={{
                                            fontSize: "0.7rem", opacity: 0.8, zIndex: 1000,
                                        }}
                                    >
                                        <i className="bi bi-cursor me-1"></i>
                                        Click to position • Drag label
                                    </div>
                                </div>
                                <small className="text-muted">
                                    <i className="bi bi-info-circle me-1"></i>
                                    You can click anywhere or drag the label to
                                    reposition.
                                </small>
                            </div>
                        </>)}
                    </>)}

                    {/* Existing waypoints section for routes */}
                    {(featureFormData.type === "route" || pendingLayer?.isRoute) && (<div className="mb-3">
                        <label htmlFor="waypoints" className="form-label">
                            Waypoints <span className="text-muted">(optional)</span>
                        </label>
                        <input
                            type="text"
                            className="form-control"
                            id="waypoints"
                            name="waypoints"
                            value={featureFormData.waypoints || ""}
                            onChange={handleFeatureInputChange}
                            placeholder="Enter waypoint names separated by commas"
                        />
                        <small className="text-muted">
                            Example: Start Point, Midway Stop, End Point
                        </small>
                    </div>)}

                    <div className="d-flex justify-content-end gap-2">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={resetFeatureForm}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {isEditMode ? "Update Feature" : "Add Feature"}
                        </button>
                    </div>
                </form>
            </div>
        </div>)}

        {/* Tool Selection */}
        <div className="mb-3 p-3 border rounded bg-light">
            <h6>Drawing Tools & Settings</h6>
            <div className="row">
                <div className="col-md-8">
                    <label className="form-label">Quick Colors:</label>
                    <div className="d-flex gap-1 flex-wrap">
                        {Object.entries(DEFAULT_COLORS).map(([type, style]) => (<button
                            key={type}
                            className="btn btn-sm"
                            style={{
                                backgroundColor: style.color,
                                width: "30px",
                                height: "30px",
                                border: selectedColor === style.color ? "3px solid #000" : "1px solid #ccc",
                                borderRadius: "4px",
                            }}
                            onClick={() => {
                                console.log(`Setting color to: ${style.color}`);
                                setSelectedColor(style.color);
                            }}
                            title={`${type} - ${style.color}`}
                        />))}
                    </div>
                    <small className="text-muted mt-1 d-block">
                        Current color: <strong>{selectedColor}</strong>
                    </small>
                </div>
                <div className="col-md-4">
                    <label className="form-label">Drawing Instructions:</label>
                    <small className="text-muted">
                        • <strong>Polygon/Rectangle:</strong> For areas and boundaries
                        <br/>• <strong>Marker:</strong> For waypoints and points of
                        interest
                    </small>
                </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="mb-3 d-flex gap-2 flex-wrap">
            <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={isSaving}
            >
                <i
                    className={`bi ${isSaving ? "bi-arrow-repeat" : "bi-floppy"} me-1`}
                ></i>
                {isSaving ? "Saving..." : "Save All Features"}
            </button>
            <button className="btn btn-secondary" onClick={handleImport}>
                <i className="bi bi-upload me-1"></i>
                Import GeoJSON
            </button>
            <button className="btn btn-outline-secondary" onClick={handleExport}>
                <i className="bi bi-download me-1"></i>
                Export GeoJSON
            </button>
            <button className="btn btn-outline-danger" onClick={handleClearAll}>
                <i className="bi bi-trash me-1"></i>
                Clear All
            </button>
        </div>

        {/* Map */}
        <div
            ref={mapDivRef}
            style={{height: "500px", width: "100%"}}
            className="border rounded"
        />

        {/* Status and Instructions */}
        <div className="mt-3">
            <div className="row">
                <div className="col-md-6">
                    <small className="text-muted">
                        <strong>Drawing Tools:</strong>
                        <br/>
                        • Use polygon/rectangle tools for areas
                        <br/>
                        • Use marker tool for waypoints
                        <br/>• Click on features to view details
                    </small>
                </div>
                <div className="col-md-6">
                    <small className="text-muted">
                        <strong>Current Features:</strong>{" "}
                        {editableData?.features?.length || 0}
                        <br/>
                        <strong>Status:</strong>{" "}
                        {isInitialized ? "Ready" : "Initializing..."}
                        <br/>
                        <strong>Selected Color:</strong> {selectedColor}
                    </small>
                </div>
            </div>
        </div>
    </div>);
};

export default GeoJSONEditor;
