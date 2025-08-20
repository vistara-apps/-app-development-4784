import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, Save, User, Building } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

const Settings = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [userProfile, setUserProfile] = useState(null)
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    logoUrl: ''
  })

  useEffect(() => {
    fetchUserProfile()
  }, [user])

  const fetchUserProfile = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (data) {
        setUserProfile(data)
        setFormData({
          companyName: data.company_name || '',
          email: data.email || user.email || '',
          logoUrl: data.logo_url || ''
        })
      } else {
        // Create profile if it doesn't exist
        setFormData({
          companyName: '',
          email: user.email || '',
          logoUrl: ''
        })
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const profileData = {
        user_id: user.id,
        email: formData.email,
        company_name: formData.companyName,
        logo_url: formData.logoUrl || null,
        updated_at: new Date().toISOString()
      }

      if (userProfile) {
        // Update existing profile
        const { error } = await supabase
          .from('users')
          .update(profileData)
          .eq('user_id', user.id)

        if (error) throw error
      } else {
        // Create new profile
        const { error } = await supabase
          .from('users')
          .insert([profileData])

        if (error) throw error
      }

      toast.success('Settings updated successfully!')
      await fetchUserProfile()
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Failed to update settings')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo file must be less than 2MB')
      return
    }

    setLoading(true)
    try {
      const fileName = `logos/${user.id}/${Date.now()}-${file.name}`
      
      const { data, error } = await supabase.storage
        .from('user-assets')
        .upload(fileName, file)

      if (error) throw error

      const { data: urlData } = supabase.storage
        .from('user-assets')
        .getPublicUrl(fileName)

      if (urlData?.publicUrl) {
        setFormData(prev => ({
          ...prev,
          logoUrl: urlData.publicUrl
        }))
        toast.success('Logo uploaded successfully!')
      }
    } catch (error) {
      console.error('Error uploading logo:', error)
      toast.error('Failed to upload logo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-8 max-w-2xl animate-fade-in">
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Settings</h1>
          <p className="text-text-secondary">Manage your account and company information</p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Profile Information */}
        <div className="card p-8">
          <div className="flex items-center space-x-3 mb-6">
            <User className="text-primary" size={24} />
            <h2 className="text-xl font-semibold text-text-primary">Profile Information</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input w-full"
                required
              />
            </div>

            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-text-primary mb-1">
                Company Name
              </label>
              <input
                type="text"
                id="companyName"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                className="input w-full"
                placeholder="Your Company Name"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center space-x-2"
            >
              <Save size={16} />
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </form>
        </div>

        {/* Company Branding */}
        <div className="card p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Building className="text-primary" size={24} />
            <h2 className="text-xl font-semibold text-text-primary">Company Branding</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Company Logo
              </label>
              <div className="flex items-center space-x-4">
                {formData.logoUrl ? (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={formData.logoUrl}
                      alt="Company Logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Building className="text-gray-400" size={24} />
                  </div>
                )}
                <div>
                  <input
                    type="file"
                    id="logo"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="logo"
                    className="btn-outline cursor-pointer flex items-center space-x-2"
                  >
                    <Upload size={16} />
                    <span>Upload Logo</span>
                  </label>
                  <p className="text-xs text-text-secondary mt-1">
                    PNG, JPG up to 2MB. Recommended size: 200x200px
                  </p>
                </div>
              </div>
            </div>

            {formData.logoUrl && (
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Logo URL
                </label>
                <input
                  type="url"
                  name="logoUrl"
                  value={formData.logoUrl}
                  onChange={handleChange}
                  className="input w-full"
                  placeholder="https://..."
                />
              </div>
            )}
          </div>
        </div>

        {/* Account Information */}
        <div className="card p-8">
          <h2 className="text-xl font-semibold text-text-primary mb-4">Account Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-text-secondary">Account Type</span>
              <span className="text-text-primary font-medium">Free Plan</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Member Since</span>
              <span className="text-text-primary">
                {userProfile ? new Date(userProfile.created_at).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings