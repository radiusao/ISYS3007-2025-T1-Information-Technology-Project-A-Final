/**
 * TourManagement component provides an admin interface for managing tours.
 *
 * Features:
 * - Fetches and displays a list of tours from the API.
 * - Allows admins to add, edit, and delete tours.
 * - Supports form fields for all tour properties, including title, duration, price, time, max participants, age requirement, special/featured flags, background image, description (with Quill rich text editor), URL slug, start marker (map marker), and optional booking site URL.
 * - Auto-generates a URL slug from the tour title in create mode.
 * - Fetches and displays available map markers and tenants for selection.
 * - Displays loading and error states.
 * - Uses Bootstrap for layout and styling.
 *
 * State:
 * - `tours`: List of all tours.
 * - `loading`: Loading state for API requests.
 * - `error`: Error message for failed operations.
 * - `formData`: Current form data for add/edit.
 * - `editMode`: Whether the form is in edit mode.
 * - `showForm`: Whether the add/edit form is visible.
 * - `mapMarkers`: List of active map markers.
 * - `tenants`: List of tenants for marker display.
 *
 * Methods:
 * - `fetchTours`: Loads all tours from the API.
 * - `handleInputChange`: Handles changes to form fields.
 * - `handleSubmit`: Handles form submission for add/edit.
 * - `handleDelete`: Deletes a tour.
 * - `handleEdit`: Populates the form for editing a tour.
 * - `resetForm`: Resets and hides the form.
 * - `getTenantName`: Returns the tenant name for a given tenant ID.
 *
 * @component
 * @returns {JSX.Element} The rendered TourManagement component.
 *
 * @author Moss @mossy-isme
 * @author Musa @KingMoses252
 * @since 27/5/2025
 *
 */

import {forwardRef, useEffect, useImperativeHandle, useRef, useState} from "react";
import {fetchFromAPI, getAuthHeader} from "../../utils/apiUtils";
import type {Tour as PrismaTour} from "@prisma/client";
import {Link} from "react-router-dom";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import LoadingScreen from "../ui/LoadingScreen";

// Extend the Tour type to include startMarker if not present in Prisma schema
type Tour = PrismaTour & {
    startMarker?: string;
};

// Interface for form data
interface TourFormData {
    id?: string;
    title: string;
    duration: string;
    price: string;
    time: string;
    maxParticipants: number;
    ageRequirement: string;
    special: boolean;
    featuredTour: boolean;
    backgroundImage: string;
    description: string;
    url: string;
    startMarker?: string;
    bookingSite?: string;
}

interface MapMarker {
    id: string;
    tenantId: string;
    icon: string;
    latitude: number;
    longitude: number;
    tooltipDirection: string;
    active: boolean;
}

// Initial empty form state
const initialFormData: TourFormData = {
    title: "",
    duration: "1 hour",
    price: "20",
    time: "10:00 AM",
    maxParticipants: 12,
    ageRequirement: "All ages",
    special: false,
    featuredTour: false,
    backgroundImage: "",
    description: "",
    startMarker: undefined,
    url: ""
};

// Age requirement options
const ageRequirementOptions = [{value: "All ages", label: "All ages"}, {
    value: "Ages 12+",
    label: "Ages 12+"
}, {value: "Ages 18+", label: "Ages 18+"}, {value: "Family friendly", label: "Family friendly"}];

// Duration options
const durationOptions = [{value: "30 min", label: "30 minutes"}, {
    value: "1 hour",
    label: "1 hour"
}, {value: "1.5 hours", label: "1.5 hours"}, {value: "2 hours", label: "2 hours"}, {
    value: "Half day",
    label: "Half day"
}, {value: "Full day", label: "Full day"}];

export interface TourManagementRef {
    showAddForm: () => void;
}

const TourManagement = forwardRef<TourManagementRef>((_props, ref) => {
    const [tours, setTours] = useState<Tour[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState<TourFormData>(initialFormData);
    const [editMode, setEditMode] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
    const [tenants, setTenants] = useState<{ id: string; tenantName: string }[]>([]);
    const quillRef = useRef<HTMLDivElement>(null);

    // Fetch tours on component mount
    useEffect(() => {
        fetchTours();
    }, []);

    useEffect(() => {
        fetchFromAPI<{ id: string; tenantName: string }[]>("tenants").then(setTenants);
    }, []);

    useEffect(() => {
        fetchFromAPI<MapMarker[]>("mapmarkers").then(markers => {
            setMapMarkers(markers.filter(m => m.active));
        });
    }, []);

    useEffect(() => {
        if (quillRef.current) {
            const quill = new Quill(quillRef.current, {theme: "snow"});
            quill.root.innerHTML = formData.description || "";
            quill.on("text-change", () => {
                setFormData(prev => ({
                    ...prev, description: quill.root.innerHTML
                }));
            });
        }
    }, [showForm]);

    function getTenantName(tenantId: string) {
        const tenant = tenants.find(t => t.id === tenantId);
        console.log(tenantId + " -> " + tenant);
        return tenant ? tenant.tenantName : tenantId;
    }

    // Fetch all tours from API
    const fetchTours = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await fetchFromAPI<Tour[]>("tours", {
                headers: getAuthHeader(),
            });
            setTours(data);
        } catch (err) {
            console.error("Error fetching tours:", err);
            setError(err instanceof Error ? err.message : "Failed to load tours");
        } finally {
            setLoading(false);
        }
    };

    // Handle form input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const {name, value, type} = e.target as HTMLInputElement;

        // Handle checkbox separately
        if (type === "checkbox") {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData((prev) => ({
                ...prev, [name]: checked,
            }));
        }
        // Handle number fields
        else if (type === "number") {
            if (name === "maxParticipants") {
                // Keep this as a number as per schema
                setFormData((prev) => ({
                    ...prev, [name]: Number.parseInt(value, 10),
                }));
            } else if (name === "price") {
                // Ensure price is always a string to match schema
                setFormData((prev) => ({
                    ...prev, [name]: value.toString(),
                }));
            } else {
                // Default handling for other number fields
                setFormData((prev) => ({
                    ...prev, [name]: Number.parseInt(value, 10),
                }));
            }
        }
        // Handle all other fields
        else {
            setFormData((prev) => ({
                ...prev, [name]: value,
            }));
        }
    };

    // Auto-populate URL field when tour title changes (only in create mode)
    useEffect(() => {
        if (!editMode && formData.title) {
            // Generate URL slug from title
            const urlSlug = formData.title
                .toLowerCase()
                .replace(/[^\w\s-]/g, "") // Remove non-word characters
                .replace(/\s+/g, "-") // Replace spaces with hyphens
                .replace(/--+/g, "-") // Replace multiple hyphens with single hyphen
                .trim();

            setFormData((prev) => ({
                ...prev, url: urlSlug,
            }));
        }
    }, [formData.title, editMode]);

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        setLoading(true);
        e.preventDefault();
        setError("");

        try {
            const url = editMode ? `tours/${formData.id}` : "tours";
            const method = editMode ? "PUT" : "POST";

            // Create a copy of the form data for submission
            const dataToSend = {...formData};

            // Ensure price is a string to match Prisma schema
            dataToSend.price = String(dataToSend.price);

            await fetchFromAPI(url, {
                method, headers: getAuthHeader(), body: JSON.stringify(dataToSend),
            });

            // Refresh tour list
            await fetchTours();

            // Reset form and close it
            resetForm();
        } catch (err) {
            console.error("Error saving tour:", err);
            setError(err instanceof Error ? err.message : "Failed to save tour");
        } finally {
            setLoading(false);
        }
    };

    // Handle deleting a tour
    const handleDelete = async (tourId: string) => {
        if (!window.confirm("Are you sure you want to delete this tour?")) {
            return;
        }

        setError("");
        try {
            await fetchFromAPI(`tours/${tourId}`, {
                method: "DELETE", headers: getAuthHeader(),
            });

            // Refresh tour list
            await fetchTours();
        } catch (err) {
            console.error("Error deleting tour:", err);
            setError(err instanceof Error ? err.message : "Failed to delete tour");
        }
    };

    // Handle editing a tour
    const handleEdit = (tour: Tour) => {
        setFormData({
            id: tour.id,
            title: tour.title,
            duration: tour.duration,
            price: tour.price,
            time: tour.time,
            maxParticipants: tour.maxParticipants,
            ageRequirement: tour.ageRequirement,
            special: tour.special,
            featuredTour: tour.featuredTour,
            backgroundImage: tour.backgroundImage,
            description: tour.description,
            url: tour.url,
            startMarker: tour.startMarker
        });

        setEditMode(true);
        setShowForm(true);
    };

    // Reset form state
    const resetForm = () => {
        setFormData(initialFormData);
        setEditMode(false);
        setShowForm(false);
    };

    // Add the function to show add form
    const showAddForm = () => {
        setEditMode(false);
        setFormData(initialFormData); // You'll need to define this for tours
        setShowForm(true);
        window.scrollTo({top: 0, behavior: 'smooth'});
    };

    // Expose the function via ref
    useImperativeHandle(ref, () => ({
        showAddForm
    }));

    if (loading && tours.length === 0) {
        return (<div className="d-flex flex-column align-items-center justify-content-center my-5">
                <div className="spinner-border text-primary mb-2" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2 text-center">Loading tours...</p>
            </div>);
    }

    return (<div className="tour-management" style={{position: "relative"}}>
            {/* Saving overlay */}

            {loading && (<LoadingScreen
                    loading={true}
                    showLogoPhase={false}
                />)}

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Add/Edit Tour Form */}
            {showForm && (<div className="card mb-4">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">{editMode ? "Edit Tour" : "Add New Tour"}</h5>
                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Close"
                            onClick={() => {
                                setEditMode(false);
                                setFormData(initialFormData);
                                setShowForm(true);
                            }}
                        />
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleSubmit}>
                            <div className="row mb-3">
                                <div className="col-md-12">
                                    <label htmlFor="title" className="form-label">Title</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-4">
                                    <label htmlFor="duration" className="form-label">Duration</label>
                                    <select
                                        className="form-select"
                                        id="duration"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {durationOptions.map(option => (<option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>))}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label htmlFor="price" className="form-label">Price</label>
                                    <div className="input-group">
                                        <span className="input-group-text">$</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            className="form-control"
                                            id="price"
                                            name="price"
                                            value={formData.price}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>
                                    <small className="text-muted">Enter 0 for free tours</small>
                                </div>
                                <div className="col-md-4">
                                    <label htmlFor="time" className="form-label">Time</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="time"
                                        name="time"
                                        value={formData.time}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="10:00 AM, 2:00 PM, etc."
                                    />
                                </div>
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-4">
                                    <label htmlFor="maxParticipants" className="form-label">Max Participants</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        id="maxParticipants"
                                        name="maxParticipants"
                                        min="1"
                                        value={formData.maxParticipants}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label htmlFor="ageRequirement" className="form-label">Age Requirement</label>
                                    <select
                                        className="form-select"
                                        id="ageRequirement"
                                        name="ageRequirement"
                                        value={formData.ageRequirement}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {ageRequirementOptions.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>))}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label htmlFor="url" className="form-label">URL Slug</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="url"
                                        name="url"
                                        value={formData.url}
                                        onChange={e => {
                                            // Sanitize input: remove slashes and unwanted characters, replace spaces with hyphens
                                            const raw = e.target.value;
                                            const sanitized = raw
                                                .toLowerCase()
                                                .replace(/[^\w\s-]/g, "") // Remove non-word chars except space and hyphen
                                                .replace(/\s+/g, "-") // Spaces to hyphens
                                                .replace(/--+/g, "-") // Multiple hyphens to single
                                                .replace(/^\-+|\-+$/g, ""); // Trim hyphens
                                            setFormData(prev => ({
                                                ...prev, url: sanitized,
                                            }));
                                        }}
                                        required
                                    />
                                    <small className="text-muted">Used in the URL for the Tours directory, such
                                        as: <Link
                                            to={`/tours/${formData.url}`}>https://superb-pastelito-ac2994.netlify.app/tours/{formData.url}</Link></small>
                                </div>
                            </div>

                            <div className="mb-3">
                                <label htmlFor="backgroundImage" className="form-label">Background Image URL</label>
                                <input
                                    type="url"
                                    className="form-control"
                                    id="backgroundImage"
                                    name="backgroundImage"
                                    value={formData.backgroundImage}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="https://..."
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="description" className="form-label">Description</label>
                                <div ref={quillRef} style={{minHeight: "150px"}}/>
                            </div>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label htmlFor="startMarker" className="form-label">Tour Start Location (Map
                                        Marker)</label>
                                    <select
                                        className="form-select"
                                        id="startMarker"
                                        name="startMarker"
                                        value={formData.startMarker || ""}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select start location</option>
                                        {mapMarkers.length === 0 ? (<option disabled>No active map markers
                                                found</option>) : (mapMarkers.map(marker => (
                                                <option key={marker.id} value={marker.id}>
                                                    {marker.icon ? `${marker.icon} - ` : ""}
                                                    {getTenantName(marker.tenantId)}
                                                </option>)))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label htmlFor="bookingSite" className="form-label">Booking Site URL
                                        (optional)</label>
                                    <input
                                        type="url"
                                        className="form-control"
                                        id="bookingSite"
                                        name="bookingSite"
                                        value={formData.bookingSite || ""}
                                        onChange={handleInputChange}
                                        placeholder="https://..."
                                        pattern="https?://.+"
                                    />
                                    <div className="form-text">
                                        Enter a valid URL (starting with http:// or https://), or leave blank if not
                                        applicable.
                                    </div>
                                </div>
                            </div>
                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <div className="form-check">
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id="special"
                                            name="special"
                                            checked={formData.special}
                                            onChange={handleInputChange}
                                        />
                                        <label className="form-check-label" htmlFor="special">
                                            Special Tour (highlighted with special styling)
                                        </label>
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-check">
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id="featuredTour"
                                            name="featuredTour"
                                            checked={formData.featuredTour}
                                            onChange={handleInputChange}
                                        />
                                        <label className="form-check-label" htmlFor="featuredTour">
                                            Featured Tour (will appear in featured section)
                                        </label>
                                    </div>
                                </div>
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
                                    {editMode ? "Update Tour" : "Add Tour"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>)}

            {/* Tour List Table */}
            <div className="table-responsive">
                <table className="table table-striped table-hover">
                    <thead>
                    <tr>
                        <th>Title</th>
                        <th>Duration</th>
                        <th>Price</th>
                        <th>Max Participants</th>
                        <th>Flags</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {tours.length === 0 ? (<tr>
                            <td colSpan={6} className="text-center">No tours found</td>
                        </tr>) : (tours.map((tour) => (<tr key={tour.id}>
                                <td>{tour.title}</td>
                                <td>{tour.duration}</td>
                                <td>${tour.price}</td>
                                <td>{tour.maxParticipants}</td>
                                <td>
                                    {tour.featuredTour && (<span className="badge bg-primary me-1">Featured</span>)}
                                    {tour.special && (<span className="badge bg-danger">Special</span>)}
                                </td>
                                <td>
                                    <div className="btn-group btn-group-sm">
                                        <button
                                            type="button"
                                            className="btn btn-outline-primary"
                                            onClick={() => handleEdit(tour)}
                                        >
                                            <i className="bi bi-pencil"/>
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger"
                                            onClick={() => handleDelete(tour.id)}
                                        >
                                            <i className="bi bi-trash"/>
                                        </button>
                                    </div>
                                </td>
                            </tr>)))}
                    </tbody>
                </table>
            </div>

            {/* Add Tour Button (when form is not showing) */}
            {!showForm && (<div className="d-flex justify-content-end mt-3">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            setEditMode(false);
                            setFormData(initialFormData);
                            setShowForm(true);
                        }}
                    >
                        <i className="bi bi-plus-circle me-1"/>
                        Add New Tour
                    </button>
                </div>)}
        </div>);
});

TourManagement.displayName = 'TourManagement';

export default TourManagement;
