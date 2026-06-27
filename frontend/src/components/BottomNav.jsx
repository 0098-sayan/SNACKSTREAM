import React from 'react'
import { NavLink } from 'react-router-dom'

const BottomNav = () => {
  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 bg-surface-dark/90 backdrop-blur-xl border-t border-border-dark safe-area-pb" 
      role="navigation" 
      aria-label="Bottom"
    >
      <div className="flex justify-center items-center h-20 px-6">
        
        {/* Home Link */}
        <NavLink 
          to="/" 
          end 
          className={({ isActive }) => 
            `flex flex-col items-center justify-center flex-1 py-3 px-4 transition-all duration-300 ${
              isActive 
                ? 'text-primary scale-110' 
                : 'text-gray-400 hover:text-gray-200'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="mb-2" aria-hidden="true">
                <svg 
                  width="28" 
                  height="28" 
                  viewBox="0 0 24 24" 
                  fill={isActive ? 'currentColor' : 'none'}
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="M3 10.5 12 3l9 7.5"/>
                  <path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"/>
                </svg>
              </span>
              <span className="text-xs font-bold">Home</span>
            </>
          )}
        </NavLink>

        {/* Saved Link */}
        <NavLink 
          to="/saved" 
          className={({ isActive }) => 
            `flex flex-col items-center justify-center flex-1 py-3 px-4 transition-all duration-300 ${
              isActive 
                ? 'text-accent scale-110' 
                : 'text-gray-400 hover:text-gray-200'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="mb-2" aria-hidden="true">
                <svg 
                  width="26" 
                  height="26" 
                  viewBox="0 0 24 24" 
                  fill={isActive ? 'currentColor' : 'none'}
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                >
                  <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>
                </svg>
              </span>
              <span className="text-xs font-bold">Saved</span>
            </>
          )}
        </NavLink>

      </div>
    </nav>
  )
}

export default BottomNav
