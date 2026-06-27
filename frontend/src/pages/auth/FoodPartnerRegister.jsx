import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const FoodPartnerRegister = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => { 
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    const businessName = e.target.businessName.value;
    const contactName = e.target.contactName.value;
    const phone = e.target.phone.value;
    const email = e.target.email.value;
    const password = e.target.password.value;
    const address = e.target.address.value;

    axios.post("http://localhost:3000/api/auth/food-partner/register", {
      name: businessName,
      contactName,
      phone,
      email,
      password,
      address
    }, { withCredentials: true })
      .then(response => {
        console.log(response.data);
        login(response.data.foodPartner);
        navigate("/create-food");
      })
      .catch(error => {
        console.error("There was an error registering!", error);
        if (error.response?.status === 409) {
          setError("An account with this email already exists.");
        } else {
          setError("Something went wrong. Please try again later.");
        }
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-6 px-4 sm:py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md sm:max-w-lg glass rounded-3xl shadow-2xl p-8 sm:p-10" 
           role="region" 
           aria-labelledby="partner-register-title">
        
        {/* Header */}
        <header className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber to-violet flex items-center justify-center shadow-lg shadow-amber/40">
            <span className="text-white font-black text-3xl">🍽️</span>
          </div>
          <h1 id="partner-register-title" 
              className="text-3xl font-black bg-gradient-to-r from-amber to-violet bg-clip-text text-transparent mb-2">
            Partner Sign Up
          </h1>
          <p className="text-gray-400 text-base">
            Grow your business with our platform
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
          
          {/* Business Name */}
          <div className="space-y-2">
            <label htmlFor="businessName" 
                   className="block text-sm font-semibold text-gray-300">
              Business Name
            </label>
            <input 
              id="businessName" 
              name="businessName" 
              type="text"
              placeholder="Tasty Bites" 
              autoComplete="organization"
              required
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {/* Two Column Layout - Contact Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="contactName" 
                     className="block text-sm font-semibold text-gray-300">
                Contact Name
              </label>
              <input 
                id="contactName" 
                name="contactName" 
                type="text"
                placeholder="Jane Doe" 
                autoComplete="name"
                required
                disabled={isSubmitting}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" 
                     className="block text-sm font-semibold text-gray-300">
                Phone
              </label>
              <input 
                id="phone" 
                name="phone" 
                type="tel"
                placeholder="+1 555 123 4567" 
                autoComplete="tel"
                required
                disabled={isSubmitting}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label htmlFor="email" 
                   className="block text-sm font-semibold text-gray-300">
              Email
            </label>
            <input 
              id="email" 
              name="email" 
              type="email" 
              placeholder="business@example.com" 
              autoComplete="email"
              required
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label htmlFor="password" 
                   className="block text-sm font-semibold text-gray-300">
              Password
            </label>
            <input 
              id="password" 
              name="password" 
              type="password" 
              placeholder="Create password" 
              autoComplete="new-password"
              required
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {/* Address */}
          <div className="space-y-2">
            <label htmlFor="address" 
                   className="block text-sm font-semibold text-gray-300">
              Address
            </label>
            <input 
              id="address" 
              name="address" 
              type="text"
              placeholder="123 Market Street" 
              autoComplete="street-address"
              required
              disabled={isSubmitting}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl placeholder-gray-500 text-white focus:outline-none focus:ring-2 focus:ring-amber focus:border-amber text-base transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <p className="text-xs sm:text-sm text-gray-500">
              Full address helps customers find you faster.
            </p>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-amber to-amber-light hover:shadow-xl hover:shadow-amber/40 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all duration-300 text-base"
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
              'Create Partner Account'
            )}
          </button>
        </form>

        {/* Sign In Link */}
        <div className="text-center mt-8 text-base text-gray-400">
          Already a partner?{' '}
          <Link to="/food-partner/login" 
                className="text-amber hover:text-amber-light font-bold transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FoodPartnerRegister;
