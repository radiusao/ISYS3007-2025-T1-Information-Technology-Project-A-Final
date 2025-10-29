/**
 * Password reset request form component that allows users to initiate a password reset process.
 *
 * This component renders a responsive Bootstrap-styled form where users can enter their email address
 * to request a password reset link. It handles form submission, loading states, and displays
 * success/error messages. The component makes an API call to the password reset endpoint and
 * provides user feedback throughout the process.
 *
 * @author Musa KingMoses252
 * @lastUpdate 1/6/25
 * @see apiUtils - For API communication utilities
 */

import React, {useState} from 'react';
import {fetchFromAPI} from '../utils/apiUtils';

/**
 * A React functional component for requesting a password reset.
 *
 * @remarks
 * This component provides a form to submit an email address for password reset.
 * It handles API communication, form validation, and feedback messaging to the user.
 *
 * @returns A React element containing the password reset request form.
 */
const PasswordResetRequest: React.FC = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    /**
     * Handles the form submission for a password reset request.
     *
     * @param e - The form event triggered on submission.
     * @returns A promise that resolves when the submission process is complete.
     * @throws Will throw an error if the API request fails.
     * @remarks Updates the local state with loading status, success message, or error message.
     * @see fetchFromAPI
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            const response = await fetchFromAPI<{ message: string }>('users/password-reset-request', {
                method: 'POST', headers: {
                    'Content-Type': 'application/json',
                }, body: JSON.stringify({email}),
            });

            setMessage(response.message);
            setEmail(''); // Clear the form
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to send reset request');
        } finally {
            setLoading(false);
        }
    };

    return (<div className="container mt-5">
        <div className="row justify-content-center">
            <div className="col-md-6">
                <div className="card">
                    <div className="card-header">
                        <h4>Reset Password</h4>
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
                                <label htmlFor="email" className="form-label">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    className="form-control"
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="Enter your email address"
                                />
                                <div className="form-text">
                                    Enter the email address associated with your account.
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>);
};

export default PasswordResetRequest; 