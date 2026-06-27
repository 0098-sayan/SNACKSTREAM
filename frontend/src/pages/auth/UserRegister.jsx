import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const UserRegister = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            const firstName = e.target.firstName.value;
            const lastName = e.target.lastName.value;
            const email = e.target.email.value;
            const password = e.target.password.value;

            // Basic validation
            if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
                setError('Please fill in all required fields.');
                return;
            }

            const response = await axios.post("http://localhost:3000/api/auth/user/register", {
                fullName: firstName.trim() + " " + lastName.trim(),
                email: email.trim(),
                password
            }, {
                withCredentials: true
            });

            console.log(response.data);
            login(response.data.user);
            navigate("/");
        } catch (err) {
            console.error("Registration error:", err);
            if (err.response?.status === 409) {
                setError("An account with this email already exists.");
            } else if (err.response?.status === 400) {
                setError("Please check your information and try again.");
            } else {
                setError("Something went wrong. Please try again later.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-6 px-4 sm:py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-md sm:max-w-lg glass rounded-3xl shadow-2xl p-8 sm:p-10" 
                 role="region" 
                 aria-labelledby="user-register-title">
                
                {/* Header */}
                <header className="text-center mb-8">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet to-amber flex items-center justify-center shadow-lg shadow-violet/40">
                        <span className="text-white font-black text-3xl">👤</span>
                    </div>
                    <h1 id="user-register-title" 
                        className="text-3xl font-black bg-gradient-to-r from-violet to-amber bg-clip-text text-transparent mb-2">
                        Create Your Account
                    </h1>
                    <p className="text-gray-400 text-base">
                        Join to explore and enjoy delicious meals
                    </p>
                </header>

                {/* Navigation Switch */}
                <nav className="text-center mb-8 text-base text-gray-400">
                    <span className="font-semibold">Switch:</span>{' '}
                    <Link to="/user/register" 
                          className="text-violet hover:text-violet-light font-bold transition-colors">
                        User
                    </Link>
                    <span className="mx-3">•</span>
                    <Link to="/food-partner/register" 
                          className="text-amber hover:text-amber-light font-bold transition-colors">
                        Food Partner
                    </Link>
                </nav>

                {/* Error Message */}
                {error && (
                    <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                        <div className="flex items-center gap-3">
                            <svg className="w-6 h-6 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <p className="text-red-300 text-sm font-semibold">{error}</p>
                        </div>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    
                    {/* Two Column Layout - First & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label htmlFor="firstName" 
                                   className="block text-sm font-semibold text-gray-300">
                                First Name
                            </label>
                            <input 
                                id="firstName" 
                                name="firstName" 
                                type="text"
                                placeholder="Jane" 
                                autoComplete="given-name"
                                required
                                disabled={isSubmitting}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-violet focus:border-violet text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="lastName" 
                                   className="block text-sm font-semibold text-gray-300">
                                Last Name
                            </label>
                            <input 
                                id="lastName" 
                                name="lastName" 
                                type="text"
                                placeholder="Doe" 
                                autoComplete="family-name"
                                required
                                disabled={isSubmitting}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-violet focus:border-violet text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {/* Email Field */}
                    <div className="space-y-2">
                        <label htmlFor="email" 
                               className="block text-sm font-semibold text-gray-300">
                            Email
                        </label>
                        <input 
                            id="email" 
                            name="email" 
                            type="email" 
                            placeholder="you@example.com" 
                            autoComplete="email"
                            required
                            disabled={isSubmitting}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-violet focus:border-violet text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                        />
                    </div>

                    {/* Password Field */}
                    <div className="space-y-2">
                        <label htmlFor="password" 
                               className="block text-sm font-semibold text-gray-300">
                            Password
                        </label>
                        <input 
                            id="password" 
                            name="password" 
                            type="password" 
                            placeholder="••••••••" 
                            autoComplete="new-password"
                            required
                            disabled={isSubmitting}
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-violet focus:border-violet text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                        />
                    </div>

                    {/* Submit Button */}
                    <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-violet to-violet-light hover:shadow-xl hover:shadow-violet/40 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all duration-300 text-base"
                    >
                        {isSubmitting ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Creating Account...</span>
                            </span>
                        ) : (
                            'Sign Up'
                        )}
                    </button>
                </form>

                {/* Sign In Link */}
                <div className="text-center mt-8 text-base text-gray-400">
                    Already have an account?{' '}
                    <Link to="/user/login" 
                          className="text-violet hover:text-violet-light font-bold transition-colors">
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default UserRegister;
