/**
 * Admin login page component that provides secure authentication for administrative users.
 * Features form validation, rate limiting feedback, account lockout handling, and token-based
 * authentication with automatic redirection to the admin dashboard upon successful login.
 * Includes password reset functionality and comprehensive error handling for various
 * authentication failure scenarios.
 *
 * @author Musa KingMoses252
 * @lastUpdate 1/6/25
 */

import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {fetchFromAPI} from "../utils/apiUtils";
import type {User} from "../types/user";

/**
 * Represents the Admin Login Page component.
 *
 * @remarks
 * This functional component provides a form for admin users to log in. It manages credentials input,
 * handles API communication for authentication, and redirects users upon successful authentication.
 */
const AdminLoginPage: React.FC = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        setRemainingAttempts(null);

        try {
            // Check both username and password are provided
            if (!username || !password) {
                setError("Username and password are required");
                setLoading(false);
                return;
            }

            const data = await fetchFromAPI<{
                message: string;
                user: User;
                token: string;
                accessToken?: string;
                refreshToken?: string;
                remainingAttempts?: number;
                lockedUntil?: string;
            }>('users/login', {
                method: "POST", headers: {
                    'Content-Type': 'application/json'
                }, body: JSON.stringify({
                    username: username.trim(), password: password
                }),
            });

            console.log('Login successful');

            // Store tokens and user data in local storage
            if (data.accessToken) {
                localStorage.setItem("authToken", data.accessToken);
                localStorage.setItem("refreshToken", data.refreshToken || '');
            } else {
                // Fallback to old token format
                localStorage.setItem("authToken", data.token);
            }
            localStorage.setItem("user", JSON.stringify(data.user));

            // Redirect to admin dashboard
            navigate("/admin");
        } catch (err: any) {
            // Handle specific error cases
            if (err.status === 423) {
                // Account locked
                const errorData = err.data || {};
                setError(errorData.message || "Account is locked. Please try again later.");
            } else if (err.status === 401) {
                // Invalid credentials
                const errorData = err.data || {};
                if (errorData.remainingAttempts !== undefined) {
                    setRemainingAttempts(errorData.remainingAttempts);
                    setError(`Invalid credentials. ${errorData.remainingAttempts} attempts remaining.`);
                } else {
                    setError(errorData.message || "Invalid username or password");
                }
            } else {
                setError(err instanceof Error ? err.message : "Login failed");
            }
        } finally {
            setLoading(false);
        }
    };

    return (<div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header bg-primary text-white">
                            <h3 className="mb-0">Admin Login</h3>
                        </div>
                        <div className="card-body">
                            {error && (<div
                                    className={`alert ${remainingAttempts !== null && remainingAttempts <= 2 ? 'alert-warning' : 'alert-danger'}`}>
                                    {error}
                                </div>)}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="username" className="form-label">
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="password" className="form-label">
                                        Password
                                    </label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        id="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <Link to="/password-reset-request" className="text-decoration-none">
                                        Forgot your password?
                                    </Link>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={loading}
                                >
                                    {loading ? "Logging in..." : "Login"}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>);
};

export default AdminLoginPage;
