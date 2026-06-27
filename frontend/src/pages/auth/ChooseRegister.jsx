import React from 'react';
import { Link } from 'react-router-dom';

const ChooseRegister = () => {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full glass rounded-3xl shadow-2xl p-8" role="region" aria-labelledby="choose-register-title">
        {/* Logo */}
        <header className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-violet to-amber flex items-center justify-center shadow-xl shadow-violet/40">
            <span className="text-white font-black text-4xl">🍕</span>
          </div>
          <h1 id="choose-register-title" className="text-3xl font-black bg-gradient-to-r from-violet to-amber bg-clip-text text-transparent mb-2">
            Join SnackStream
          </h1>
          <p className="text-gray-400 text-base">
            Pick how you want to join the platform
          </p>
        </header>
        
        <div className="flex flex-col gap-4">
          <Link 
            to="/user/register" 
            className="group w-full bg-gradient-to-r from-violet to-violet-light hover:shadow-xl hover:shadow-violet/40 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 text-center flex items-center justify-center gap-3"
          >
            <span className="text-xl">👤</span>
            I'm a Food Lover
          </Link>
          
          <Link 
            to="/food-partner/register" 
            className="group w-full glass hover:bg-white/10 text-white font-bold py-4 px-6 rounded-2xl border border-white/10 transition-all duration-300 text-center flex items-center justify-center gap-3"
          >
            <span className="text-xl">🍽️</span>
            I'm a Food Partner
          </Link>
        </div>
        
        <div className="text-center mt-10 space-y-4">
          <p className="text-base text-gray-400">
            Already have an account?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link 
              to="/user/login" 
              className="text-violet hover:text-violet-light font-bold text-base transition-colors"
            >
              Sign in as User
            </Link>
            <span className="text-gray-600 hidden sm:block">•</span>
            <Link 
              to="/food-partner/login" 
              className="text-amber hover:text-amber-light font-bold text-base transition-colors"
            >
              Sign in as Partner
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChooseRegister;
