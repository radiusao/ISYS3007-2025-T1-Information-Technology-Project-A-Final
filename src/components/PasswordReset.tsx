/**
 * Password reset component for handling secure password resets via email tokens.
 *
 * This component provides a secure interface for users to reset their passwords using
 * a token-based authentication system. It validates the reset token from URL parameters,
 * enforces strong password requirements with real-time validation, and provides user
 * feedback throughout the reset process. Upon successful password reset, users are
 * automatically redirected to the login page.
 *
 * @author Musa KingMoses252
 * @lastUpdate 1/6/25
 * @see apiUtils - For API communication utilities
 */

import React, {useEffect, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {fetchFromAPI} from '../utils/apiUtils';

/**
 * A React functional component for handling the password reset flow.
 *
 * @remarks
 * This component validates the password and confirms it before submitting a reset request.
 * It also checks the validity of the reset token and provides user feedback through alerts.
 *
 * @see {@link https://reactjs.org/docs/components-and-props.html} for more about React functional components.
 */
const PasswordReset: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

    const token = searchParams.get('token');

    useEffect(() => {
        if (!token) {
            setError('Invalid reset link. Please request a new password reset.');
        }
    }, [token]);

    /**
     * Validates a password string against a predefined set of rules.
     *
     * @param password - The password string to validate.
     * @returns An array of error messages describing which validation rules were not met.
     *          If the array is empty, the password satisfies all rules.
     * @remarks
     * The password is validated based on the following criteria:
     * - Must be at least 8 characters long.
     * - Must not exceed 128 characters.
     * - Must contain at least one lowercase letter.
     * - Must contain at least one uppercase letter.
     * - Must contain at least one numeric digit.
     * - Must contain at least one special character from the set `@$!%*?&`.
     */
    const validatePassword = (password: string): string[] => {
        const errors: string[] = [];

        if (password.length < 8) {
            errors.push('Password must be at least 8 characters long');
        }
        if (password.length > 128) {
            errors.push('Password must not exceed 128 characters');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (!/\d/.test(password)) {
            errors.push('Password must contain at least one number');
        }
        if (!/[@$!%*?&]/.test(password)) {
            errors.push('Password must contain at least one special character (@$!%*?&)');
        }

        return errors;
    };

    /**
     * Handles changes to the password input field.
     *
     * @param e - The change event triggered by the password input field.
     * @returns void
     * @remarks
     * Updates the `newPassword` state with the value from the input field,
     * and sets password validation errors by invoking the `validatePassword` function.
     * @see validatePassword
     */
    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const password = e.target.value;
        setNewPassword(password);
        setPasswordErrors(validatePassword(password));
    };

    /**
     * Handles the submission of the password reset form.
     *
     * @param {React.FormEvent} e - The form submission event.
     * @returns {Promise<void>} A promise that resolves when the submission process is complete.
     * @throws Will throw an error if the reset process fails.
     * @remarks This function performs validation checks for token validity, password match,
     * and password strength before sending a reset request to the API. It updates state
     * variables for error messages, form submission status, and navigation.
     * @see {@link fetchFromAPI}
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!token) {
            setError('Invalid reset token');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        const errors = validatePassword(newPassword);
        if (errors.length > 0) {
            setPasswordErrors(errors);
            return;
        }

        setLoading(true);

        try {
            const response = await fetchFromAPI<{ message: string }>('users/password-reset', {
                method: 'POST', headers: {
                    'Content-Type': 'application/json',
                }, body: JSON.stringify({token, newPassword}),
            });

            setMessage(response.message);

            // Redirect to login after 3 seconds
            setTimeout(() => {
                navigate('/admin/login');
            }, 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    return (<div className="container mt-5">
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-header">
                        <h4>Set New Password</h4>
                    </div>
                    <div className="card-body">
                        {message && (<div className="alert alert-success" role="alert">
                            {message}
                            <br/>
                            <small>Redirecting to login page...</small>
                        </div>)}
                        {error && (<div className="alert alert-danger" role="alert">
                            {error}
                        </div>)}
                        {!token ? (<div className="alert alert-warning" role="alert">
                            Invalid reset link. Please request a new password reset.
                        </div>) : (<form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="newPassword" className="form-label">
                                    New Password
                                </label>
                                <input
                                    type="password"
                                    className={`form-control ${passwordErrors.length > 0 ? 'is-invalid' : ''}`}
                                    id="newPassword"
                                    value={newPassword}
                                    onChange={handlePasswordChange}
                                    required
                                />
                                {passwordErrors.length > 0 && (<div className="invalid-feedback">
                                    <ul className="mb-0">
                                        {passwordErrors.map((err, index) => (<li key={index}>{err}</li>))}
                                    </ul>
                                </div>)}
                            </div>
                            <div className="mb-3">
                                <label htmlFor="confirmPassword" className="form-label">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    className="form-control"
                                    id="confirmPassword"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <small className="text-muted">
                                    Password must be 8-128 characters long and contain at least one uppercase
                                    letter,
                                    one lowercase letter, one number, and one special character (@$!%*?&).
                                </small>
                            </div>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading || passwordErrors.length > 0}
                            >
                                {loading ? 'Resetting...' : 'Reset Password'}
                            </button>
                        </form>)}
                    </div>
                </div>
            </div>
        </div>
    </div>);
};

export default PasswordReset; 