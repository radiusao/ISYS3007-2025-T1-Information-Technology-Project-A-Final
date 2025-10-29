/**
 * ChangePassword component provides a secure password change interface for authenticated users.
 *
 * This component renders a form that allows users to change their password by providing their current password
 * and entering a new password that meets security requirements. The component includes real-time password
 * validation, confirmation matching, error handling, and success feedback. It uses Bootstrap styling for
 * a consistent UI experience and integrates with the application's API utilities for secure password updates.
 *
 * @author Musa KingMoses252
 * @lastUpdate 1/6/25
 * @see ../utils/apiUtils - For API communication utilities
 * @see ../types/user - For User type definitions
 */

import React, {useState} from 'react';
import {fetchFromAPI} from '../utils/apiUtils';
import type {User} from '../types/user';

/**
 * Represents the properties required for changing a user's password.
 *
 * @interface ChangePasswordProps
 * @property {User} user - The user whose password is to be changed.
 * @property {() => void} [onSuccess] - Optional callback function to invoke upon successful password change.
 */
interface ChangePasswordProps {
    user: User;
    onSuccess?: () => void;
}

/**
 * ChangePassword component for allowing a user to change their password.
 *
 * @param {ChangePasswordProps} props - The props for the component.
 * @param {User} props.user - The current user object containing at least the user's ID.
 * @param {() => void} [props.onSuccess] - Callback function triggered after a successful password change.
 * @returns {React.ReactElement} A React component for rendering the password change form.
 * @remarks
 * - The component performs client-side validation for the new password.
 * - Validation ensures the password meets specific complexity requirements (length, character mix).
 * - Handles asynchronous API requests to update the password via `fetchFromAPI`.
 * @throws Will display error messages if the API call fails or validation errors occur.
 * @see {@link validatePassword} for the password validation logic.
 */
const ChangePassword: React.FC<ChangePasswordProps> = ({user, onSuccess}) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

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

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const password = e.target.value;
        setNewPassword(password);
        setPasswordErrors(validatePassword(password));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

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
            const response = await fetchFromAPI<{ message: string }>(`users/${user.id}/change-password`, {
                method: 'PUT', headers: {
                    'Content-Type': 'application/json',
                }, body: JSON.stringify({
                    currentPassword, newPassword, confirmPassword,
                }),
            });

            setMessage(response.message);

            // Clear form
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setPasswordErrors([]);

            // Call success callback if provided
            if (onSuccess) {
                setTimeout(onSuccess, 2000);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    return (<div className="card">
            <div className="card-header">
                <h5 className="mb-0">Change Password</h5>
            </div>
            <div className="card-body">
                {message && (<div className="alert alert-success" role="alert">
                        {message}
                    </div>)}
                {error && (<div className="alert alert-danger" role="alert">
                        {error}
                    </div>)}
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="currentPassword" className="form-label">
                            Current Password
                        </label>
                        <input
                            type="password"
                            className="form-control"
                            id="currentPassword"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                        />
                    </div>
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
                            Confirm New Password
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
                            Password must be 8-128 characters long and contain at least one uppercase letter,
                            one lowercase letter, one number, and one special character (@$!%*?&).
                        </small>
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || passwordErrors.length > 0}
                    >
                        {loading ? 'Changing...' : 'Change Password'}
                    </button>
                </form>
            </div>
        </div>);
};

export default ChangePassword; 