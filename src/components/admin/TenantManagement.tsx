/**
 * TenantManagement component provides an admin interface for managing Makers (tenants) and Venues.
 *
 * Features:
 * - Fetches and displays a list of tenants (makers and venues) from the API.
 * - Allows admins to add, edit, and delete tenants.
 * - Supports form input for tenant details, including name, category, location, contact info, logo, background image, and map marker settings.
 * - Integrates a rich text editor (Quill) for tenant descriptions.
 * - Provides icon selection with color filtering for map markers.
 * - Separates display and management of Makers and Venues in distinct tables.
 * - Provides real-time feedback with loading and error states.
 *
 * State Management:
 * - `tenants`: List of all tenants fetched from the API.
 * - `loading`: Indicates if data is being loaded or an operation is in progress.
 * - `error`: Stores error messages for display.
 * - `formData`: Holds the current form state for adding/editing a tenant.
 * - `editMode`: Determines if the form is in edit or add mode.
 * - `showForm`: Controls visibility of the tenant form.
 * - `iconOptions`: List of available map marker icons from static JSON file.
 * - `selectedIconColor`: Currently selected color filter for icons.
 * - `filteredIconOptions`: Icons filtered by the selected color.
 *
 * Usage:
 * - Render this component within an admin route/page to allow management of tenants and venues.
 * - Requires supporting utility functions (`fetchFromAPI`, `getAuthHeader`), and components (`MapPicker`, `LoadingScreen`).
 *
 * @component
 *
 * @author Moss @mossy-isme
 * @author Musa @KingMoses252
 * @since 27/5/2025
 *
 */
import {forwardRef, useEffect, useImperativeHandle, useRef, useState,} from "react";
import {fetchFromAPI, getAuthHeader} from "../../utils/apiUtils";
import type {Tenant as PrismaTenant} from "@prisma/client";
import {MapPicker} from "./MapPicker";
import {Link} from "react-router-dom";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import LoadingScreen from "../ui/LoadingScreen";
import QRCode from "qrcode";

/**
 * Represents a Tenant object which extends the PrismaTenant type and integrates optional map marker details.
 *
 * The Tenant type is used to define a tenant entity with additional optional properties
 * for handling map marker information. This includes properties for the icon, geographic
 * coordinates (latitude and longitude), tooltip direction, and whether the marker is active.
 *
 * This type provides a way to work with tenants and their optionally associated map marker
 * metadata in applications where such mapping functionality is required.
 *
 * @type {PrismaTenant} PrismaTenant - The base type extended by Tenant.
 * @property {Object} [mapMarker] - Optional map marker information.
 * @property {string} mapMarker.icon - The icon representation for the map marker.
 * @property {number} mapMarker.latitude - The latitude coordinate for the map marker.
 * @property {number} mapMarker.longitude - The longitude coordinate for the map marker.
 * @property {string} mapMarker.tooltipDirection - The direction in which the tooltip is displayed.
 * @property {boolean} mapMarker.active - Indicates whether the map marker is active.
 */
type Tenant = PrismaTenant & {
    mapMarker?: {
        icon: string;
        latitude: number;
        longitude: number;
        tooltipDirection: string;
        active: boolean;
    };
};

/**
 * Represents the data structure for tenant form information.
 */
interface TenantFormData {
    id?: string;
    tenantName: string;
    tenantLogo: string;
    category: string;
    location: string;
    isVenue: boolean;
    businessHours?: string;
    phone?: string;
    website?: string;
    description: string;
    backgroundImage: string;
    featured: boolean;
    url: string;
    mapMarker?: {
        icon: string;
        latitude: number;
        longitude: number;
        tooltipDirection: string;
        active: boolean;
    };
}

/**
 * Represents the initial form data structure for a tenant.
 * This object contains default values for the tenant-related form inputs
 * used in the application.
 *
 * @typedef {Object} TenantFormData
 * @property {string} tenantName - The name of the tenant. Defaults to an empty string.
 * @property {string} tenantLogo - The URL for the tenant's logo. Defaults to "/src/assets/logo.png".
 * @property {string} category - The category of the tenant. Defaults to "None".
 * @property {string} location - The physical location of the tenant. Defaults to an empty string.
 * @property {boolean} isVenue - Indicates if the tenant is a venue. Defaults to false.
 * @property {string} businessHours - The business hours of the tenant. Defaults to an empty string.
 * @property {string} phone - The contact phone number of the tenant. Defaults to an empty string.
 * @property {string} website - The website URL of the tenant. Defaults to an empty string.
 * @property {string} description - A description of the tenant. Defaults to a single space.
 * @property {string} backgroundImage - The URL for the tenant's background image. Defaults to "/src/assets/default_backgroundimage.JPG".
 * @property {boolean} featured - Indicates whether the tenant is featured. Defaults to false.
 */
const initialFormData: TenantFormData = {
    tenantName: "",
    tenantLogo: "/src/assets/logo.png",
    category: "None",
    location: "",
    isVenue: false,
    businessHours: "",
    phone: "",
    website: "",
    description: " ",
    backgroundImage: "/src/assets/default_backgroundimage.JPG",
    featured: false,
    url: "",
    mapMarker: {
        icon: "farmhouse",
        latitude: -28.635784,
        longitude: 153.553559,
        tooltipDirection: "bottom",
        active: true,
    },
};

/**
 * Represents a list of category options available for selection.
 *
 * Each object in the array contains the following properties:
 * - `value`: A string representing the identifier or key of the category.
 * - `label`: A string representing the display name of the category.
 *
 * Example categories include: "None", "Food", "Retail", "Services", and more.
 */
const categoryOptions = [
    {value: "None", label: "None"},
    {value: "Food", label: "Food"},
    {value: "Retail", label: "Retail"},
    {value: "Services", label: "Services"},
    {value: "Activities", label: "Activities"},
    {value: "Venue", label: "Venue"},
    {value: "Info Point", label: "Info Point"},
    {value: "Paddock", label: "Paddock"},
];

/**
 * Represents an interface for managing tenant operations.
 *
 * Provides a method to display the form for adding a new tenant.
 */
export interface TenantManagementRef {
    showAddForm: () => void;
}

/**
 * Component for managing tenants and their details.
 * Provides functionalities to fetch tenant data, manage state for tenant forms,
 * handle CRUD (Create, Read, Update, Delete) operations, and additional features
 * such as rich text editing and QR code generation.
 *
 * The component supports:
 * - Displaying a list of tenants
 * - Adding or editing tenant information through a form
 * - Deleting tenants
 * - URL slug generation from tenant names for SEO-friendly URLs
 * - Viewing QR codes associated with tenants
 * - Filtering and managing icons for tenants
 *
 * Utilizes `useState` for managing component state and hooks like `useEffect` to
 * handle asynchronous operations such as fetching data from an API and initializing
 * the Quill editor for rich text formatting.
 *
 * State variables:
 * - `tenants`: List of tenants
 * - `loading`: A boolean indicating loading state for async operations
 * - `error`: An error message string for failed operations
 * - `form*/
const TenantManagement = forwardRef<TenantManagementRef>((_props, ref) => {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState<TenantFormData>(initialFormData);
    const [editMode, setEditMode] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [iconOptions, setIconOptions] = useState<
        {
            value: string;
            label: string;
            url: string;
            color?: string;
            iconName?: string;
        }[]
    >([]);
    const [selectedIconColor, setSelectedIconColor] = useState<string>("all");
    const [filteredIconOptions, setFilteredIconOptions] = useState<
        {
            value: string;
            label: string;
            url: string;
            color?: string;
            iconName?: string;
        }[]
    >([]);

    // Add QR popup state
    const [showQRPopup, setShowQRPopup] = useState(false);
    const [qrCodeData, setQrCodeData] = useState<string | null>(null);
    const [qrLoading, setQrLoading] = useState(false);
    const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);

    const quillRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchTenants();
    }, []);

    // Fetch icon options from the icons.json file
    // This file is used in place of a dynamic database for icons due to current limitations
    useEffect(() => {
        fetch("/src/assets/icons/icons.json")
            .then((res) => res.json())
            .then((data) => {
                if (data.icons) {
                    const processedIcons = data.icons.map((icon: any) => {
                        const parts = icon.value.split("_");
                        const color = parts[0];
                        const iconName = parts.slice(1).join("_");

                        return {
                            ...icon,
                            color: color,
                            iconName: iconName,
                            label: icon.label.replace(/_/g, " "),
                        };
                    });

                    setIconOptions(processedIcons);
                    setFilteredIconOptions(processedIcons);
                } else {
                    console.error("Invalid manifest format");
                }
            })
            .catch((err) => {
                console.error("Error fetching icons:", err);
                setIconOptions([]);
                setFilteredIconOptions([]);
            });
    }, []);

    useEffect(() => {
        if (quillRef.current) {
            const quill = new Quill(quillRef.current, {theme: "snow"});
            quill.root.innerHTML = formData.description || "";
            quill.on("text-change", () => {
                setFormData((prev) => ({
                    ...prev,
                    description: quill.root.innerHTML,
                }));
            });
        }
    }, [showForm]);

    const fetchTenants = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await fetchFromAPI<Tenant[]>("tenants", {
                headers: getAuthHeader(),
            });
            setTenants(data);
        } catch (err) {
            console.error("Error fetching tenants:", err);
            setError(err instanceof Error ? err.message : "Failed to load tenants");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        const {name, value, type} = e.target as HTMLInputElement;

        if (type === "checkbox") {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData((prev) => ({
                ...prev,
                [name]: checked,
            }));
            setFormData((prev) => ({
                ...prev,
                website: "",
            }));
        } else if (name.startsWith("map_")) {
            const mapField = name.replace("map_", "");

            let parsedValue: string | number | boolean = value;
            if (mapField === "latitude" || mapField === "longitude") {
                parsedValue = value === "" ? 0 : parseFloat(value);
            } else if (mapField === "active") {
                parsedValue = value === "true";
            }

            setFormData((prev) => ({
                ...prev,
                mapMarker: {
                    ...prev.mapMarker!,
                    [mapField]: parsedValue,
                },
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const generateUrlSlug = (tenantName: string): string => {
        return tenantName
            .toLowerCase()
            .replace(/[^\w\s-]/g, "")
            .replace(/\s+/g, "")
            .replace(/--+/g, "")
            .trim();
    };

    useEffect(() => {
        if (!editMode && formData.tenantName) {
            const urlSlug = generateUrlSlug(formData.tenantName);
            setFormData((prev) => ({
                ...prev,
                url: urlSlug,
            }));
        }
    }, [formData.tenantName, editMode, formData.isVenue]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        window.scrollTo(0, 0);

        try {
            const url = editMode ? `tenants/${formData.id}` : "tenants";
            const method = editMode ? "PUT" : "POST";

            const dataToSend = {...formData};

            await fetchFromAPI(url, {
                method,
                headers: getAuthHeader(),
                body: JSON.stringify(dataToSend),
            });

            await fetchTenants();

            resetForm();
        } catch (err) {
            console.error("Error saving tenant:", err);
            setError(err instanceof Error ? err.message : "Failed to save tenant");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (tenantId: string) => {
        if (!window.confirm("Are you sure you want to delete this tenant?")) {
            return;
        }

        setError("");
        setLoading(true);
        try {
            await fetchFromAPI(`tenants/${tenantId}`, {
                method: "DELETE",
                headers: getAuthHeader(),
            });

            await fetchTenants();
            setLoading(false);
        } catch (err) {
            console.error("Error deleting tenant:", err);
            setError(err instanceof Error ? err.message : "Failed to delete tenant");
        }
    };

    const showQRCode = async (tenant: Tenant) => {
        setCurrentTenant(tenant);
        setShowQRPopup(true);
        setQrCodeData(null);
        setQrLoading(true);

        try {
            const tenantUrl = `${window.location.origin}/explore?id=${tenant.tenantName}`;
            const dataUrl = await QRCode.toDataURL(tenantUrl, {
                width: 256,
                margin: 2,
                color: {
                    dark: "#000000",
                    light: "#FFFFFF",
                },
            });

            setQrCodeData(dataUrl);
        } catch (err) {
            console.error("Error while creating QR code:", err);
            setError("Failed to generate QR code");
        } finally {
            setQrLoading(false);
        }
    };

    // Handle QR code download
    const downloadQRCode = () => {
        if (!qrCodeData || !currentTenant) return;

        const a = document.createElement("a");
        a.href = qrCodeData;
        a.download = `${currentTenant.url}-qr.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Close QR popup
    const closeQRPopup = () => {
        setShowQRPopup(false);
        setQrCodeData(null);
        setQrLoading(false);
        setCurrentTenant(null);
    };

    // Handle editing a tenant
    // Fetches tenant details and populates the form for editing
    // Sets the formData state with the tenant's current details
    // Switches the form to edit mode and displays it
    // Displays an error message if fetching tenant details fails
    const handleEdit = async (tenant: Tenant) => {
        try {
            setFormData({
                id: tenant.id,
                tenantName: tenant.tenantName,
                tenantLogo: tenant.tenantLogo,
                category: tenant.category,
                location: tenant.location,
                isVenue: tenant.isVenue || false,
                businessHours: tenant.businessHours || undefined,
                phone: tenant.phone || undefined,
                website: tenant.website || "",
                description: tenant.description,
                backgroundImage: tenant.backgroundImage,
                featured: tenant.featured,
                url: tenant.url,
                mapMarker: tenant.mapMarker
                    ? {
                        icon: tenant.mapMarker.icon || "farmhouse",
                        latitude: tenant.mapMarker.latitude || -28.635784,
                        longitude: tenant.mapMarker.longitude || 153.553559,
                        tooltipDirection: tenant.mapMarker.tooltipDirection,
                        active: tenant.mapMarker.active,
                    }
                    : initialFormData.mapMarker,
            });

            // Set color filter based on the current icon
            if (tenant.mapMarker?.icon && tenant.mapMarker.icon.includes("_")) {
                const iconColor = tenant.mapMarker.icon.split("_")[0];
                setSelectedIconColor(iconColor);
            }

            setEditMode(true);
            setShowForm(true);
        } catch (err) {
            console.error("Error fetching tenant details:", err);
            setError(
                err instanceof Error ? err.message : "Failed to load tenant details"
            );
        }
    };

    // Reset the form to initial state
    // Clears the formData state and switches off edit mode
    // Hides the form after resetting
    // This function is called when the user cancels the form or after a successful submission
    const resetForm = () => {
        setFormData(initialFormData);
        setEditMode(false);
        setShowForm(false);
    };

    // Format date string to a more readable format
    // If the date string is empty or undefined, returns "Never"
    // Otherwise, converts the date string to a local date string
    // This function is used to display the last updated date in a user-friendly format
    const formatDate = (dateString?: string) => {
        if (!dateString) return "Never";
        return new Date(dateString).toLocaleString();
    };

    // Add these helper functions before the component return
    const getAvailableColors = () => {
        const colors = [
            ...new Set(iconOptions.map((icon) => icon.color).filter(Boolean)),
        ];
        return colors.sort();
    };

    const filterIconsByColor = (color: string) => {
        if (color === "all") {
            return iconOptions;
        }
        return iconOptions.filter((icon) => icon.color === color);
    };

    // Update filtered options when color selection or icon options change
    useEffect(() => {
        setFilteredIconOptions(filterIconsByColor(selectedIconColor));
    }, [selectedIconColor, iconOptions]);

    // Add the function to show add form
    const showAddForm = () => {
        setEditMode(false);
        setFormData(initialFormData);
        setSelectedIconColor("all");
        setShowForm(true);
        window.scrollTo({top: 0, behavior: "smooth"});
    };

    // Expose the function via ref
    useImperativeHandle(ref, () => ({
        showAddForm,
    }));

    return (
        <div className="tenant-management">
            {}
            {loading && <LoadingScreen loading={true} showLogoPhase={false}/>}

            {error && <div className="alert alert-danger">{error}</div>}

            {/* QR Code Popup Modal */}
            {showQRPopup && (
                <div
                    className="modal fade show"
                    style={{display: "block", backgroundColor: "rgba(0,0,0,0.5)"}}
                    onClick={closeQRPopup}
                >
                    <div
                        className="modal-dialog modal-dialog-centered"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    QR Code - {currentTenant?.tenantName}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Close"
                                    onClick={closeQRPopup}
                                ></button>
                            </div>
                            <div className="modal-body text-center">
                                <div
                                    style={{
                                        minHeight: "280px",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "center",
                                        alignItems: "center",
                                    }}
                                >
                                    {qrLoading ? (
                                        <div>
                                            <div
                                                className="spinner-border text-primary mb-3"
                                                role="status"
                                                style={{width: "3rem", height: "3rem"}}
                                            >
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                            <p className="text-muted">Generating QR code...</p>
                                        </div>
                                    ) : qrCodeData ? (
                                        <div>
                                            <img
                                                src={qrCodeData}
                                                alt={`QR Code for ${currentTenant?.tenantName}`}
                                                className="img-fluid mb-3"
                                                style={{
                                                    maxWidth: "256px",
                                                    border: "1px solid #dee2e6",
                                                    borderRadius: "8px",
                                                }}
                                            />
                                            <p className="text-muted small">
                                                Scan to
                                                visit: {window.location.origin}/explore?id={currentTenant?.tenantName.toLowerCase()}
                                            </p>
                                        </div>
                                    ) : (
                                        <div>
                                            <i
                                                className="bi bi-exclamation-triangle text-warning"
                                                style={{fontSize: "3rem"}}
                                            ></i>
                                            <p className="text-muted mt-2">
                                                Failed to generate QR code
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer justify-content-center">
                                {qrCodeData && !qrLoading && (
                                    <>
                                        <button
                                            type="button"
                                            className="btn btn-success"
                                            onClick={downloadQRCode}
                                        >
                                            <i className="bi bi-download me-2"></i>
                                            Download QR Code
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={closeQRPopup}
                                        >
                                            Close
                                        </button>
                                    </>
                                )}
                                {(qrLoading || !qrCodeData) && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={closeQRPopup}
                                    >
                                        Close
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {}
            {showForm && (
                <div className="card mb-4">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">
                            {editMode ? "Edit Maker/Venue" : "Add New Maker/Venue"}
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Close"
                            onClick={() => {
                                setEditMode(false);
                                setFormData(initialFormData);
                                setShowForm(false);
                            }}
                        />
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleSubmit}>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="tenantName" className="form-label">
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="tenantName"
                                        name="tenantName"
                                        value={formData.tenantName}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="url" className="form-label">
                                        URL Slug
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="url"
                                        name="url"
                                        value={formData.url}
                                        onChange={(e) => {
                                            const raw = e.target.value;
                                            const sanitized = raw
                                                .toLowerCase()
                                                .replace(/[^\w\s-]/g, "")
                                                .replace(/\s+/g, "")
                                                .replace(/--+/g, "")
                                                .replace(/^\-+|\-+$/g, "");
                                            setFormData((prev) => ({
                                                ...prev,
                                                url: sanitized,
                                            }));
                                        }}
                                        required
                                    />
                                    <small className="text-muted">
                                        Used in the URL for the Makers directory, such as:{" "}
                                        <Link to={`/makers/${formData.url}`}>
                                            https://superb-pastelito-ac2994.netlify.app/makers/
                                            {formData.url}
                                        </Link>
                                    </small>
                                </div>
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="category" className="form-label">
                                        Category
                                    </label>
                                    <select
                                        className="form-select"
                                        id="category"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {categoryOptions.map((option) => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                                label={option.label}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="location" className="form-label">
                                        Location
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>
                            {!formData.isVenue && (
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <label htmlFor="businessHours" className="form-label">
                                            Business Hours
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="businessHours"
                                            name="businessHours"
                                            value={formData.businessHours}
                                            onChange={handleInputChange}
                                            placeholder="Mon-Fri: 9am-5pm, Sat-Sun: 10am-4pm"
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label htmlFor="phone" className="form-label">
                                            Phone
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="mb-3">
                                <label htmlFor="website" className="form-label">
                                    Contact Link
                                    <span className="text-muted"> (optional)</span>
                                </label>
                                <input
                                    type={formData.isVenue ? "email" : "url"}
                                    className="form-control"
                                    id="website"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleInputChange}
                                    placeholder={
                                        formData.isVenue
                                            ? "hi@example.com (optional)"
                                            : "https://... (optional)"
                                    }
                                />
                                <small className="text-muted small">
                                    If left empty, this marker will only show the description in
                                    the popup (no contact button).
                                </small>
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="tenantLogo" className="form-label">
                                        Logo URL or Path
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="tenantLogo"
                                        name="tenantLogo"
                                        value={formData.tenantLogo}
                                        onChange={handleInputChange}
                                        onBlur={(e) => {
                                            if (!e.target.value) {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                }));
                                            }
                                        }}
                                        required
                                        placeholder="https://..."
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="backgroundImage" className="form-label">
                                        Background Image URL or Path
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="backgroundImage"
                                        name="backgroundImage"
                                        value={formData.backgroundImage}
                                        onChange={handleInputChange}
                                        onBlur={(e) => {
                                            if (!e.target.value) {
                                                setFormData((prev) => ({
                                                    ...prev,
                                                }));
                                            }
                                        }}
                                        required
                                        placeholder="https://..."
                                    />
                                </div>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="description" className="form-label">
                                    Description
                                    <br/>
                                    <span className="small text-muted">
                    The first 40 words are shown in the popup feature of the
                    map.
                  </span>
                                </label>
                                <div ref={quillRef} style={{minHeight: "150px"}}/>
                            </div>

                            {!formData.isVenue && (
                                <div className="mb-3 form-check">
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="featured"
                                        name="featured"
                                        checked={formData.featured}
                                        onChange={handleInputChange}
                                    />
                                    <label className="form-check-label" htmlFor="featured">
                                        Featured Maker
                                    </label>
                                </div>
                            )}
                            <div className="mb-3 form-check">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    id="isVenue"
                                    name="isVenue"
                                    checked={formData.isVenue}
                                    onChange={handleInputChange}
                                />
                                <label className="form-check-label" htmlFor="isVenue">
                                    Is this a Venue or Info Point? (e.g., for events, functions)
                                </label>
                            </div>

                            <hr className="my-4"/>

                            <h6 className="mb-3">Map Marker Settings</h6>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="iconColorFilter" className="form-label">
                                        Filter by Color
                                    </label>
                                    <select
                                        className="form-select"
                                        id="iconColorFilter"
                                        value={selectedIconColor}
                                        onChange={(e) => {
                                            setSelectedIconColor(e.target.value);
                                        }}
                                    >
                                        <option value="all">All Colors</option>
                                        {getAvailableColors().map((color) => (
                                            <option key={color} value={color}>
                                                {color
                                                    ? color.charAt(0).toUpperCase() + color.slice(1)
                                                    : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="map_icon" className="form-label">
                                        Icon
                                    </label>
                                    <select
                                        className="form-select"
                                        id="map_icon"
                                        name="map_icon"
                                        value={formData.mapMarker?.icon}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {filteredIconOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Icon Preview Section */}
                            <div className="row mb-3">
                                <div className="col-12">
                                    <label className="form-label">
                                        Icon Preview
                                        {selectedIconColor !== "all" &&
                                            ` (${
                                                selectedIconColor.charAt(0).toUpperCase() +
                                                selectedIconColor.slice(1)
                                            } icons)`}
                                    </label>
                                    <div
                                        className="d-flex flex-wrap gap-2 p-3 border rounded"
                                        style={{maxHeight: "200px", overflowY: "auto"}}
                                    >
                                        {filteredIconOptions.length > 0 ? (
                                            filteredIconOptions.map((option) => {
                                                const isSelected =
                                                    formData.mapMarker?.icon === option.value;
                                                return (
                                                    <div
                                                        key={option.value}
                                                        className={`p-2 border rounded ${
                                                            isSelected
                                                                ? "border-primary bg-light"
                                                                : "border-secondary"
                                                        }`}
                                                        style={{
                                                            cursor: "pointer",
                                                            minWidth: "80px",
                                                            textAlign: "center",
                                                        }}
                                                        onClick={() => {
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                mapMarker: {
                                                                    ...prev.mapMarker!,
                                                                    icon: option.value,
                                                                },
                                                            }));
                                                        }}
                                                        title={option.label} // Tooltip with full name
                                                    >
                                                        <img
                                                            src={option.url}
                                                            alt={option.label}
                                                            style={{
                                                                width: "32px",
                                                                height: "32px",
                                                                display: "block",
                                                                margin: "0 auto",
                                                            }}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                            }}
                                                        />
                                                        <div className="mt-1">
                                                            <small
                                                                style={{fontSize: "0.7rem", lineHeight: "1"}}
                                                            >
                                                                {option.label.length > 10
                                                                    ? `${option.label.substring(0, 10)}...`
                                                                    : option.label}
                                                            </small>
                                                        </div>
                                                        {option.color && (
                                                            <div>
                                <span
                                    className="badge badge-sm"
                                    style={{
                                        fontSize: "0.6rem",
                                        backgroundColor:
                                            option.color === "stone"
                                                ? "#8e8e93"
                                                : option.color === "cream"
                                                    ? "#f2f2f7"
                                                    : option.color === "fields"
                                                        ? "#34c759"
                                                        : option.color === "compost"
                                                            ? "#8b4513"
                                                            : "#6c757d",
                                        color:
                                            option.color === "cream"
                                                ? "#000"
                                                : "#fff",
                                    }}
                                >
                                  {option.color}
                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="text-muted">
                                                No icons available for the selected color.
                                            </div>
                                        )}
                                    </div>
                                    <small className="text-muted">
                                        {filteredIconOptions.length} icons available
                                        {selectedIconColor !== "all" && ` for ${selectedIconColor}`}
                                        {formData.mapMarker?.icon &&
                                            ` | Selected: ${
                                                iconOptions.find(
                                                    (i) => i.value === formData.mapMarker?.icon
                                                )?.label || formData.mapMarker.icon
                                            }`}
                                    </small>
                                </div>
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="map_latitude" className="form-label">
                                        Latitude
                                    </label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        className="form-control"
                                        id="map_latitude"
                                        name="map_latitude"
                                        value={formData.mapMarker?.latitude}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="map_longitude" className="form-label">
                                        Longitude
                                    </label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        className="form-control"
                                        id="map_longitude"
                                        name="map_longitude"
                                        value={formData.mapMarker?.longitude}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="row mb-3">
                                <div className="col-md-12">
                                    <MapPicker
                                        lat={formData.mapMarker?.latitude ?? -28.635784}
                                        lng={formData.mapMarker?.longitude ?? 153.553559}
                                        icon={formData.mapMarker?.icon ?? "custom"}
                                        onChange={(lat, lng) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                mapMarker: {
                                                    ...prev.mapMarker!,
                                                    latitude: lat,
                                                    longitude: lng,
                                                },
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            <div className="mb-3 form-check">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    id="map_active"
                                    name="map_active"
                                    checked={formData.mapMarker?.active}
                                    onChange={(e) => {
                                        setFormData((prev) => ({
                                            ...prev,
                                            mapMarker: {
                                                ...prev.mapMarker!,
                                                active: e.target.checked,
                                            },
                                        }));
                                    }}
                                />
                                <label className="form-check-label" htmlFor="map_active">
                                    Show on Map
                                </label>
                            </div>

                            <div className="d-flex justify-content-end gap-2">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editMode ? "Update Maker/Venue" : "Add Maker/Venue"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {}

            <h4 className="mt-5 mb-3">Makers & Businesses</h4>
            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead>
                    <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Featured</th>
                        <th>Last Updated</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {tenants.length === 0 ||
                    tenants.every((tenant) => tenant.isVenue) ? (
                        <tr>
                            <td colSpan={6} className="text-center">
                                No makers found
                            </td>
                        </tr>
                    ) : (
                        tenants.map(
                            (tenant) =>
                                !tenant.isVenue && (
                                    <tr key={tenant.id}>
                                        <td>{tenant.tenantName}</td>
                                        <td>
                        <span
                            className={`badge ${
                                tenant.category === "Food"
                                    ? "bg-success"
                                    : tenant.category === "Retail"
                                        ? "bg-info"
                                        : "bg-secondary"
                            }`}
                        >
                          {tenant.category}
                        </span>
                                        </td>
                                        <td>{tenant.location}</td>
                                        <td>
                                            {tenant.featured ? (
                                                <span className="badge bg-primary">Yes</span>
                                            ) : (
                                                <span className="badge bg-dark-subtle text-dark">
                            No
                          </span>
                                            )}
                                        </td>
                                        <td>{formatDate(tenant.updatedAt.toString())}</td>
                                        <td>
                                            <div className="btn-group btn-group-sm">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    onClick={() => showQRCode(tenant)}
                                                    title="Generate QR Code"
                                                >
                                                    <i className="bi bi-qr-code"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    onClick={() => handleEdit(tenant)}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger"
                                                    onClick={() => handleDelete(tenant.id)}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                        )
                    )}
                    </tbody>
                </table>
            </div>

            {}
            <h4 className="mt-5 mb-3">Venues & Info Points</h4>
            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead>
                    <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Contact Email</th>
                        <th>Last Updated</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {tenants.length === 0 ||
                    tenants.every((tenant) => !tenant.isVenue) ? (
                        <tr>
                            <td colSpan={6} className="text-center">
                                No venues found
                            </td>
                        </tr>
                    ) : (
                        tenants.map(
                            (tenant) =>
                                tenant.isVenue && (
                                    <tr key={tenant.id}>
                                        <td>{tenant.tenantName}</td>
                                        <td>
                        <span
                            className={`badge ${
                                tenant.category === "Venue"
                                    ? "bg-warning text-dark"
                                    : "bg-secondary"
                            }`}
                        >
                          {tenant.category}
                        </span>
                                        </td>
                                        <td>{tenant.location}</td>
                                        <td>
                                            {tenant.website || (
                                                <span className="text-muted fst-italic">
                            Waypoint
                          </span>
                                            )}
                                        </td>
                                        <td>{formatDate(tenant.updatedAt.toString())}</td>
                                        <td>
                                            <div className="btn-group btn-group-sm">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    onClick={() => showQRCode(tenant)}
                                                    title="Generate QR Code"
                                                >
                                                    <i className="bi bi-qr-code"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    onClick={() => handleEdit(tenant)}
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger"
                                                    onClick={() => handleDelete(tenant.id)}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                        )
                    )}
                    </tbody>
                </table>
            </div>

            {}
            {!showForm && (
                <div className="d-flex justify-content-end mt-3">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            setEditMode(false);
                            setFormData(initialFormData);
                            setShowForm(true);
                        }}
                    >
                        <i className="bi bi-plus-circle me-1"></i>
                        Add New Maker/Venue
                    </button>
                </div>
            )}
        </div>
    );
});

/**
 * Represents the display name of the TenantManagement module.
 * This property is typically used for identifying or displaying
 * the name associated with the tenant management functionality.
 */
TenantManagement.displayName = "TenantManagement";

export default TenantManagement;
