/**
 * UserManagement component provides an admin interface for managing users.
 *
 * Features:
 * - Fetches and displays a list of users from the API.
 * - Allows admins to add new users, edit existing users, and delete users.
 * - Supports form validation and displays error messages.
 * - Handles user roles (admin/editor) and displays last login information.
 * - Uses Bootstrap for styling and layout.
 *
 * State:
 * - `users`: List of users fetched from the API.
 * - `loading`: Indicates if user data is being loaded.
 * - `error`: Stores error messages for display.
 * - `formData`: Holds the current form data for add/edit operations.
 * - `editMode`: Determines if the form is in edit mode.
 * - `showForm`: Controls visibility of the add/edit user form.
 *
 * Methods:
 * - `fetchUsers`: Loads users from the API.
 * - `handleInputChange`: Updates form data on input change.
 * - `handleSubmit`: Handles form submission for adding or editing users.
 * - `handleDelete`: Deletes a user after confirmation.
 * - `handleEdit`: Populates the form with user data for editing.
 * - `resetForm`: Resets the form state and hides the form.
 * - `formatDate`: Formats date strings for display.
 *
 * @component
 *
 * @author Musa (KingMoses252)
 * @since 18/5/2025
 */

import { useState, useEffect } from "react";
import { fetchFromAPI, getAuthHeader } from "../../utils/apiUtils";
import type { User } from "../../types/user";

/**
 * Represents the structure of user form data.
 *
 * This interface is used for creating or managing user-related data in forms. It defines
 * the required and optional properties associated with a user.
 *
 * Properties:
 * - `id` (optional): The unique identifier for the user.
 * - `username`: The username associated with the user, which is required.
 * - `password`: The password for the user, which is required.
 * - `name`: The full name of the user, which is required.
 * - `email`: The email address of the user, which is required.
 * - `role`: The role or position assigned to the user, which is required.
 */
interface UserFormData {
  id?: string;
  username: string;
  password: string;
  name: string;
  email: string;
  role: string;
}

/**
 * Represents the initial state for a user form data object.
 *
 * This object is used to initialize the form fields with default values
 * for a new user or reset them whenever necessary.
 *
 * @typedef {Object} UserFormData
 * @property {string} username - The username of the user, initially set to an empty string.
 * @property {string} password - The password of the user, initially set to an empty string.
 * @property {string} name - The full name of the user, initially set to an empty string.
 * @property {string} email - The email address of the user, initially set to an empty string.
 * @property {string} role - The role of the user, defaulting to "editor".
 */
const initialFormData: UserFormData = {
  username: "",
  password: "",
  name: "",
  email: "",
  role: "editor",
};

/**
 * Manages the state and behaviors for the user management functionality.
 *
 * Provides various operations such as fetching users from the API,
 * adding new users, editing existing users, and deleting users.
 * It manages form visibility, input handling, loading states,
 * and error handling for operations.
 *
 * @return {JSX.Element} A JSX element representing the user management interface.
 */
const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState<UserFormData>(initialFormData);
  const [editMode, setEditMode] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  /**
   * Asynchronously fetches a list of users from the API.
   *
   * Sets the loading state to true before initiating the fetch operation
   * and sets it back to false after the operation is completed. Manages
   * the error state by setting an error message if the fetch operation fails.
   * If successful, updates the user data with the fetched result.
   *
   * The function sends an authenticated request to the "users" endpoint
   * and expects to fetch an array of users.
   *
   * Handles exceptions by logging them to the console and updating the error state.
   *
   * @async
   * @function fetchUsers
   * @returns {Promise<void>} A promise that resolves when the fetch operation is complete.
   */
  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchFromAPI<User[]>("users", {
        headers: getAuthHeader(),
      });
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handles the change event for input and select elements.
   *
   * Updates the state with the name and value of the target input or select field.
   *
   * @param {React.ChangeEvent<HTMLInputElement | HTMLSelectElement>} e - The change event triggered by an input or select element.
   */
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * Handles the form submission event for user data.
   *
   * This function manages the creation or updating of user data by determining
   * the appropriate API endpoint (`users` for creation or `users/:id` for updating)
   * and HTTP method (`POST` or `PUT`) based on the `editMode` flag. It also processes
   * the form data, conditionally excludes the password for updates if not provided,
   * and sends the data to the backend API.
   *
   * Upon successful operation, the function refreshes the user list and resets the form.
   * If an error occurs during the API call, it logs the error to the console and sets
   * an error message.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - The form submission event.
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      const url = editMode ? `users/${formData.id}` : "users";
      const method = editMode ? "PUT" : "POST";

      const dataToSend = { ...formData };

      if (editMode && !dataToSend.password) {
        const { password, ...dataWithoutPassword } = dataToSend;
        await fetchFromAPI(url, {
          method,
          headers: getAuthHeader(),
          body: JSON.stringify(dataWithoutPassword),
        });
      } else {
        await fetchFromAPI(url, {
          method,
          headers: getAuthHeader(),
          body: JSON.stringify(dataToSend),
        });
      }

      await fetchUsers();

      resetForm();
    } catch (err) {
      console.error("Error saving user:", err);
      setError(err instanceof Error ? err.message : "Failed to save user");
    }
  };

  /**
   * Asynchronously handles the deletion of a user by their ID.
   *
   * Prompts the user for confirmation before proceeding with the deletion.
   * If confirmed, it sends a DELETE request to the API to remove the user.
   * If the operation is successful, it refreshes the list of users.
   * In case of an error, it logs the error to the console and sets an error message.
   *
   * @param {string} userId - The unique identifier of the user to be deleted.
   * @returns {Promise<void>} A promise that resolves when the operation is complete.
   */
  const handleDelete = async (userId: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    setError("");
    try {
      await fetchFromAPI(`users/${userId}`, {
        method: "DELETE",
        headers: getAuthHeader(),
      });

      await fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
      setError(err instanceof Error ? err.message : "Failed to delete user");
    }
  };

  /**
   * Updates state to enable edit mode for a specific user.
   *
   * This function is responsible for setting the form data with the details
   * of the provided user, enabling edit mode, and displaying the form. It
   * is typically used to prepare the application for editing user information.
   *
   * @param {User} user - An object containing the details of the user to be edited.
   *    - user.id: The unique identifier of the user.
   *    - user.username: The username of the user.
   *    - user.name: The full name of the user.
   *    - user.email: The email address of the user.
   *    - user.role: The role or permission level assigned to the user.
   */
  const handleEdit = (user: User) => {
    setFormData({
      id: user.id,
      username: user.username,
      password: "",
      name: user.name,
      email: user.email,
      role: user.role,
    });
    setEditMode(true);
    setShowForm(true);
  };

  /**
   * Resets the form state to its initial configuration.
   *
   * This function performs the following actions:
   * - Resets the form data to the initial values specified in `initialFormData`.
   * - Disables the edit mode by setting `editMode` to false.
   * - Hides the form by setting `showForm` to false.
   */
  const resetForm = () => {
    setFormData(initialFormData);
    setEditMode(false);
    setShowForm(false);
  };

  /**
   * Converts a date string into a localized date and time string.
   * If no date string is provided, it returns the default string "Never".
   *
   * @param {string} [dateString] - The input date string to be converted. Optional.
   * @returns {string} A localized string representation of the input date, or "Never" if no input is provided.
   */
  const formatDate = (dateString?: string) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleString();
  };

  if (loading && users.length === 0) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading users...</p>
      </div>
    );
  }

  return (
    <div className="user-management">
      {error && <div className="alert alert-danger">{error}</div>}

      {}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h5 className="mb-0">{editMode ? "Edit User" : "Add New User"}</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={resetForm}
            ></button>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label htmlFor="username" className="form-label">
                    Username
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="password" className="form-label">
                    {editMode
                      ? "Password (leave blank to keep unchanged)"
                      : "Password"}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!editMode}
                  />
                </div>
              </div>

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
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="role" className="form-label">
                  Role
                </label>
                <select
                  className="form-select"
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                </select>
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
                  {editMode ? "Update User" : "Add User"}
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
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>
                    <span
                      className={`badge ${
                        user.role === "admin" ? "bg-danger" : "bg-info"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td>{formatDate(user.lastLogin)}</td>
                  <td>
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => handleEdit(user)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => handleDelete(user.id)}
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
            Add New User
          </button>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
