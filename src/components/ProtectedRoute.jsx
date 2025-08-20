import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import AuthModal from './AuthModal'

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(!user)

  if (!user) {
    return (
      <>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-text-primary mb-4">Sign in required</h2>
            <p className="text-text-secondary mb-6">Please sign in to access this page.</p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-primary"
            >
              Sign In
            </button>
          </div>
        </div>
        {showAuthModal && (
          <AuthModal onClose={() => setShowAuthModal(false)} />
        )}
      </>
    )
  }

  return children
}

export default ProtectedRoute