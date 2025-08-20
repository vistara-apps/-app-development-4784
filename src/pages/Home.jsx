import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, FileText, Send, BarChart3, CheckCircle, ArrowRight } from 'lucide-react'
import AuthModal from '../components/AuthModal'
import { useAuth } from '../contexts/AuthContext'

const Home = () => {
  const { user } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)

  const features = [
    {
      icon: Camera,
      title: 'AI Photo Analysis',
      description: 'Upload job site photos and let AI identify materials and estimate quantities automatically.'
    },
    {
      icon: FileText,
      title: 'Professional Estimates',
      description: 'Generate branded PDF quotes with your company logo and custom terms in minutes.'
    },
    {
      icon: Send,
      title: 'Client Communication',
      description: 'Send estimates directly to clients and track their status in real-time.'
    },
    {
      icon: BarChart3,
      title: 'Project Tracking',
      description: 'Manage multiple projects and keep track of all your estimates in one place.'
    }
  ]

  const benefits = [
    'Save 80% of time on estimate creation',
    'Increase accuracy with AI-powered analysis',
    'Professional branded quotes',
    'Real-time client tracking',
    'Free to get started'
  ]

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-text-primary mb-6">
              Generate Professional Estimates from{' '}
              <span className="text-primary">Job Site Photos</span> in Minutes
            </h1>
            <p className="text-xl text-text-secondary mb-8 leading-relaxed">
              AI-powered construction estimation tool that analyzes your job site photos 
              and creates professional, branded quotes automatically.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/dashboard" className="btn-primary text-lg px-8 py-3">
                  Go to Dashboard
                  <ArrowRight className="ml-2" size={20} />
                </Link>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="btn-primary text-lg px-8 py-3"
                >
                  Start Free Trial
                  <ArrowRight className="ml-2" size={20} />
                </button>
              )}
              <Link to="#features" className="btn-outline text-lg px-8 py-3">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-surface">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
              How PhotoQuote AI Works
            </h2>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto">
              Transform your estimation process with AI-powered automation
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className="text-center animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Icon className="text-primary" size={32} />
                  </div>
                  <h3 className="text-xl font-semibold text-text-primary mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-text-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-6">
                Why Contractors Choose PhotoQuote AI
              </h2>
              <p className="text-xl text-text-secondary mb-8">
                Stop spending hours on manual estimates. Let AI do the heavy lifting 
                while you focus on winning more projects.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="text-green-500 flex-shrink-0" size={20} />
                    <span className="text-text-primary font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8">
                <div className="bg-surface rounded-lg shadow-card p-6 mb-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <Camera className="text-primary" size={24} />
                    <span className="font-semibold">Photo Upload</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-100 rounded aspect-square"></div>
                    <div className="bg-gray-100 rounded aspect-square"></div>
                  </div>
                </div>
                <div className="bg-surface rounded-lg shadow-card p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <FileText className="text-green-500" size={24} />
                    <span className="font-semibold">Generated Estimate</span>
                  </div>
                  <div className="space-y-2">
                    <div className="bg-gray-100 rounded h-3 w-full"></div>
                    <div className="bg-gray-100 rounded h-3 w-4/5"></div>
                    <div className="bg-gray-100 rounded h-3 w-3/5"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Transform Your Estimation Process?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Join hundreds of contractors who are already saving time and winning more projects with PhotoQuote AI.
          </p>
          {user ? (
            <Link to="/projects/new" className="bg-white text-primary hover:bg-gray-100 font-semibold text-lg px-8 py-3 rounded-md transition-colors">
              Create Your First Project
            </Link>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-white text-primary hover:bg-gray-100 font-semibold text-lg px-8 py-3 rounded-md transition-colors"
            >
              Get Started Free
            </button>
          )}
        </div>
      </section>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </div>
  )
}

export default Home