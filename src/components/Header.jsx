import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, User, LogOut, Settings, Plus } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import AuthModal from './AuthModal'

const Header = () => {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
    setShowUserMenu(false)
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface border-b border-gray-200">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">PQ</span>
              </div>
              <span className="text-xl font-bold text-text-primary">PhotoQuote AI</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              {user ? (
                <>
                  <Link to="/dashboard" className="text-text-secondary hover:text-text-primary transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/projects/new" className="btn-primary flex items-center space-x-2">
                    <Plus size={16} />
                    <span>New Project</span>
                  </Link>
                  <div className="relative">
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center space-x-2 text-text-secondary hover:text-text-primary transition-colors"
                    >
                      <User size={20} />
                      <span className="hidden sm:block">{user.email}</span>
                    </button>
                    
                    {showUserMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-surface rounded-md shadow-lg border border-gray-200">
                        <div className="py-1">
                          <Link
                            to="/settings"
                            className="flex items-center px-4 py-2 text-sm text-text-secondary hover:bg-gray-50"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Settings size={16} className="mr-2" />
                            Settings
                          </Link>
                          <button
                            onClick={handleSignOut}
                            className="flex items-center w-full px-4 py-2 text-sm text-text-secondary hover:bg-gray-50"
                          >
                            <LogOut size={16} className="mr-2" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary"
                >
                  Get Started
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-md hover:bg-gray-100"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              {user ? (
                <div className="space-y-2">
                  <Link
                    to="/dashboard"
                    className="block px-4 py-2 text-text-secondary hover:text-text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/projects/new"
                    className="block px-4 py-2 text-text-secondary hover:text-text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    New Project
                  </Link>
                  <Link
                    to="/settings"
                    className="block px-4 py-2 text-text-secondary hover:text-text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="block w-full text-left px-4 py-2 text-text-secondary hover:text-text-primary"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowAuthModal(true)
                    setIsMenuOpen(false)
                  }}
                  className="block w-full text-left px-4 py-2 text-primary font-medium"
                >
                  Get Started
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </>
  )
}

export default Header