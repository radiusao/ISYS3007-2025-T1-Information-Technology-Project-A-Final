/**
 * EventManagement component provides an admin interface for managing events.
 *
 * Features:
 * - Fetches and displays a list of events from the API.
 * - Allows admins to create, edit, and delete events.
 * - Includes a form with fields for event details such as title, date, time, emoji, image, category, description, price, booking site, tickets availability, and location.
 * - Utilizes Quill rich text editor for the event description field.
 * - Automatically generates a URL slug from the event title.
 * - Displays a loading screen during API operations and handles error states.
 * - Responsive table layout for event listing with action buttons for editing and deleting.
 *
 * @component
 * @returns {JSX.Element} The rendered EventManagement admin interface.
 *
 * @author Moss @mossy-isme
 * @author Musa @KingMoses252
 * @since 27/5/2025
 *
 */

import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from "react";
import { fetchFromAPI, getAuthHeader } from "../../utils/apiUtils";
import type { Event } from "@prisma/client";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import { Link } from "react-router-dom";
import LoadingScreen from "../ui/LoadingScreen";

interface EventFormData {
  id?: string;
  title: string;
  date: string;
  hourStart: string;
  hourEnd: string;
  emoji: string;
  img: string;
  url: string;
  category: string;
  description: string;
  ticketsAvailable: boolean;
  price: string;
  bookingSite?: string;
  location?: string;
}

export interface EventManagementRef {
  showAddForm: () => void;
}

/**
 * The initial values for the event form in the Event Management component.
 *
 * @remarks
 * This object provides default values for creating or editing an event,
 * ensuring the form fields are pre-populated with sensible defaults.
 *
 * @type {EventFormData}
 * @property {string} title - The title of the event.
 * @property {string} date - The date of the event (YYYY-MM-DD).
 * @property {string} hourStart - The start time of the event (HH:mm).
 * @property {string} hourEnd - The end time of the event (HH:mm).
 * @property {string} emoji - An emoji representing the event.
 * @property {string} img - The image URL for the event.
 * @property {string} url - The URL for more event information.
 * @property {string} category - The category of the event (e.g., Workshop).
 * @property {string} description - A description of the event.
 * @property {boolean} ticketsAvailable - Whether tickets are available for the event.
 * @property {string} price - The price of the event (as a string).
 * @property {string} bookingSite - The booking site URL for the event.
 * @property {string} location - The location where the event will be held.
 */
const initialFormData: EventFormData = {
  title: "",
  date: "",
  hourStart: "10:00",
  hourEnd: "12:00",
  emoji: "🎭",
  img: "",
  url: "",
  category: "Workshop",
  description: "",
  ticketsAvailable: true,
  price: "0",
  bookingSite: "",
  location: "",
};

/**
 * An array of event category options for selection components.
 * Each option contains a `value` (used internally) and a `label` (displayed to users).
 * Categories include Workshop, Concert, Market, Festival, Tour, and Other.
 */
const categoryOptions = [
  { value: "Workshop", label: "Workshop" },
  { value: "Concert", label: "Concert" },
  { value: "Market", label: "Market" },
  { value: "Festival", label: "Festival" },
  { value: "Tour", label: "Tour" },
  { value: "Other", label: "Other" },
];

/**
 * List of emoji options representing different event categories.
 * Each option contains a `value` (emoji) and a `label` (emoji with category name).
 * Used for selecting or displaying event types in the admin event management UI.
 */
const emojiOptions = [
  { value: "🎭", label: "🎭 Arts" },
  { value: "🎵", label: "🎵 Music" },
  { value: "🍽️", label: "🍽️ Food" },
  { value: "🌱", label: "🌱 Garden" },
  { value: "🧘", label: "🧘 Wellness" },
  { value: "👨‍👩‍👧‍👦", label: "👨‍👩‍👧‍👦 Family" },
  { value: "🎪", label: "🎪 Festival" },
  { value: "🎨", label: "🎨 Art" },
  { value: "🌎", label: "🌎 Environment" },
  { value: "🐄", label: "🐄 Farm" },
];

/**
 * EventManagement is a React functional component for managing events in the admin interface.
 *
 * Features:
 * - Fetches and displays a list of events from the API.
 * - Allows admins to add, edit, and delete events.
 * - Provides a form with fields for event details such as title, date, time, category, emoji, price, image URL, URL slug, description (with Quill rich text editor), booking site, ticket availability, and location.
 * - Automatically generates a URL slug from the event title.
 * - Handles loading and error states.
 * - Displays events in a responsive table with actions for editing and deleting.
 *
 * State Management:
 * - `events`: List of events fetched from the API.
 * - `loading`: Indicates if data is being loaded.
 * - `error`: Stores error messages.
 * - `formData`: Holds the current form data for creating or editing an event.
 * - `editMode`: Determines if the form is in edit mode.
 * - `showForm`: Controls the visibility of the event form.
 *
 * Dependencies:
 * - Assumes existence of utility functions such as `fetchFromAPI`, `getAuthHeader`, and constants like `initialFormData`, `categoryOptions`, and `emojiOptions`.
 * - Uses Quill for rich text editing of the event description.
 *
 * @component
 */
const EventManagement = forwardRef<EventManagementRef>((_props, ref) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState<EventFormData>(initialFormData);
  const [editMode, setEditMode] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const quillRef = useRef<HTMLDivElement>(null);

  // Fetch events when the component mounts
  useEffect(() => {
    fetchEvents();
  }, []);

  // Function to fetch events from the API
  const fetchEvents = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchFromAPI<Event[]>("events", {
        headers: getAuthHeader(),
      });
      setEvents(data);
    } catch (err) {
      console.error("Error fetching events:", err);
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  // Initialize Quill editor for the description field when the form is shown
  // This effect runs when the form is shown or when the component mounts
  useEffect(() => {
    if (quillRef.current) {
      const quill = new Quill(quillRef.current, { theme: "snow" });
      quill.root.innerHTML = formData.description || "";
      quill.on("text-change", () => {
        setFormData((prev) => ({
          ...prev,
          description: quill.root.innerHTML,
        }));
      });
    }
  }, [showForm]);

  // Handle input changes for form fields
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;

    // Handle checkbox input separately
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // Function to generate a URL slug from the event title
  const generateUrlSlug = (title: string): string => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/--+/g, "-")
      .trim();
  };

  // Automatically generate URL slug when the title changes and not in edit mode
  useEffect(() => {
    if (!editMode && formData.title) {
      const urlSlug = generateUrlSlug(formData.title);
      setFormData((prev) => ({
        ...prev,
        url: urlSlug,
      }));
    }
  }, [formData.title, editMode]);

  // Handle form submission for adding or editing events
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setLoading(true);
    e.preventDefault();
    setError("");

    // Try to save the event data
    try {
      const url = editMode ? `events/${formData.id}` : "events";
      const method = editMode ? "PUT" : "POST";
      const dataToSend = { ...formData };

      await fetchFromAPI(url, {
        method,
        headers: getAuthHeader(),
        body: JSON.stringify(dataToSend),
      });

      await fetchEvents();
      setLoading(false);

      resetForm();
    } catch (err) {
      console.error("Error saving event:", err);
      setError(err instanceof Error ? err.message : "Failed to save event");
    }
  };

  // Handle event deletion
  // Prompts the user for confirmation before deleting an event
  const handleDelete = async (eventId: string) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setError("");
    try {
      await fetchFromAPI(`events/${eventId}`, {
        method: "DELETE",
        headers: getAuthHeader(),
      });

      await fetchEvents();
    } catch (err) {
      console.error("Error deleting event:", err);
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  };

  // Handle editing an event
  const handleEdit = (event: Event) => {
    setFormData({
      id: event.id,
      title: event.title,
      date: event.date,
      hourStart: event.hourStart,
      hourEnd: event.hourEnd,
      emoji: event.emoji,
      img: event.img,
      url: event.url,
      category: event.category,
      description: event.description,
      ticketsAvailable: event.ticketsAvailable,
      price: event.price,
    });

    setEditMode(true);
    setShowForm(true);
  };

  // Reset the form to initial state
  const resetForm = () => {
    setFormData(initialFormData);
    setEditMode(false);
    setShowForm(false);
  };

  // Add the function to show add form
  const showAddForm = () => {
    setEditMode(false);
    setFormData(initialFormData); // You'll need to define this for events
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Expose the function via ref
  useImperativeHandle(ref, () => ({
    showAddForm
  }));

  // Render the component
  // Displays the event management interface with a form for adding/editing events and a table for listing events
  return (
    <div className="event-management">
      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <LoadingScreen loading={true} showLogoPhase={false} />}
      {}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              {editMode ? "Edit Event" : "Add New Event"}
            </h5>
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
                <div className="col-md-8">
                  <label htmlFor="title" className="form-label">
                    Title
                  </label>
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
                <div className="col-md-4">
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
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-4">
                  <label htmlFor="date" className="form-label">
                    Date
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label htmlFor="hourStart" className="form-label">
                    Start Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    id="hourStart"
                    name="hourStart"
                    value={formData.hourStart}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label htmlFor="hourEnd" className="form-label">
                    End Time
                  </label>
                  <input
                    type="time"
                    className="form-control"
                    id="hourEnd"
                    name="hourEnd"
                    value={formData.hourEnd}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="emoji" className="form-label">
                    Emoji Icon
                  </label>
                  <select
                    className="form-select"
                    id="emoji"
                    name="emoji"
                    value={formData.emoji}
                    onChange={handleInputChange}
                    required
                  >
                    {emojiOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label htmlFor="price" className="form-label">
                    Price
                  </label>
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
                  <small className="text-muted">Enter 0 for free events</small>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="img" className="form-label">
                    Image URL
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    id="img"
                    name="img"
                    value={formData.img}
                    onChange={handleInputChange}
                    required
                    placeholder="https://..."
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
                    onChange={handleInputChange}
                    required
                  />
                  <small className="text-muted">
                    Used in the URL for the Events directory, such as:{" "}
                    <Link to={`/events/${formData.url}`}>
                      https://superb-pastelito-ac2994.netlify.app/events/
                      {formData.url}
                    </Link>
                  </small>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <div ref={quillRef} style={{ minHeight: "150px" }} />
              </div>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="bookingSite" className="form-label">
                    Booking Site
                  </label>
                  <input
                    type="url"
                    className="form-control"
                    id="bookingSite"
                    name="bookingSite"
                    value={formData.bookingSite}
                    onChange={handleInputChange}
                    placeholder="https://..."
                  />
                </div>
                <div className="col-md-2 form-check align-content-center">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="ticketsAvailable"
                    name="ticketsAvailable"
                    checked={formData.ticketsAvailable}
                    onChange={handleInputChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="ticketsAvailable"
                  >
                    Tickets Available
                  </label>
                </div>
                <div className="col-md-4">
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
                  />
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
                  {editMode ? "Update Event" : "Add Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead>
            <tr>
              <th>Title</th>
              <th>Date & Time</th>
              <th>Category</th>
              <th>Price</th>
              <th>Tickets</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">
                  No events found
                </td>
              </tr>
            ) : (
              events.map((event) => (
                <tr key={event.id}>
                  <td>
                    <span className="me-2">{event.emoji}</span>
                    {event.title}
                  </td>
                  <td>
                    {event.date} <br />
                    <small className="text-muted">
                      {event.hourStart} - {event.hourEnd}
                    </small>
                  </td>
                  <td>
                    <span className="badge bg-info">{event.category}</span>
                  </td>
                  <td>
                    {parseFloat(event.price) > 0 ? `$${event.price}` : "Free"}
                  </td>
                  <td>
                    {event.ticketsAvailable ? (
                      <span className="badge bg-success">Available</span>
                    ) : (
                      <span className="badge bg-danger">Sold Out</span>
                    )}
                  </td>
                  <td>
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => handleEdit(event)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => handleDelete(event.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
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
            Add New Event
          </button>
        </div>
      )}
    </div>
  );
});

EventManagement.displayName = 'EventManagement';

export default EventManagement;
