import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Upload, Loader } from 'lucide-react'
import { useProjects } from '../contexts/ProjectContext'
import { analyzeJobSitePhotos } from '../lib/openai'
import { supabase } from '../lib/supabase'
import ImageUpload from '../components/ImageUpload'
import toast from 'react-hot-toast'

const NewProject = () => {
  const navigate = useNavigate()
  const { createProject } = useProjects()
  const { register, handleSubmit, formState: { errors } } = useForm()
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)

  const onSubmit = async (data) => {
    if (images.length === 0) {
      toast.error('Please upload at least one photo')
      return
    }

    setLoading(true)
    
    try {
      // Create project first
      const { data: project, error: projectError } = await createProject({
        client_name: data.clientName,
        client_email: data.clientEmail,
        job_site_address: data.jobSiteAddress,
        description: data.description || null,
        status: 'draft'
      })

      if (projectError) throw projectError

      // Upload images to Supabase Storage
      const imageUrls = []
      for (const image of images) {
        const fileName = `${project.project_id}/${Date.now()}-${image.file.name}`
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('project-images')
          .upload(fileName, image.file)

        if (uploadError) {
          console.error('Upload error:', uploadError)
          continue
        }

        const { data: urlData } = supabase.storage
          .from('project-images')
          .getPublicUrl(fileName)

        if (urlData?.publicUrl) {
          imageUrls.push(urlData.publicUrl)
        }
      }

      if (imageUrls.length === 0) {
        throw new Error('Failed to upload images')
      }

      // Analyze photos with AI
      const aiAnalysis = await analyzeJobSitePhotos(imageUrls, {
        clientName: data.clientName,
        jobSiteAddress: data.jobSiteAddress,
        description: data.description
      })

      // Create estimate from AI analysis
      const { error: estimateError } = await supabase
        .from('estimates')
        .insert([
          {
            project_id: project.project_id,
            estimate_name: `Initial Estimate - ${data.clientName}`,
            materials: aiAnalysis.materials || [],
            labor_hours: aiAnalysis.labor?.hours || 0,
            labor_cost: aiAnalysis.labor?.totalCost || 0,
            total_cost: aiAnalysis.totalEstimate || 0,
            ai_analysis: aiAnalysis,
            status: 'draft'
          }
        ])

      if (estimateError) throw estimateError

      toast.success('Project created and estimate generated successfully!')
      navigate(`/projects/${project.project_id}`)

    } catch (error) {
      console.error('Error creating project:', error)
      toast.error(error.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-8 max-w-2xl animate-fade-in">
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-text-primary">New Project</h1>
          <p className="text-text-secondary">Create a new project and generate estimates from photos</p>
        </div>
      </div>

      <div className="card p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Project Information */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-text-primary">Project Information</h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="clientName" className="block text-sm font-medium text-text-primary mb-1">
                  Client Name *
                </label>
                <input
                  type="text"
                  id="clientName"
                  {...register('clientName', { required: 'Client name is required' })}
                  className="input w-full"
                  placeholder="John Smith"
                />
                {errors.clientName && (
                  <p className="text-red-500 text-sm mt-1">{errors.clientName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="clientEmail" className="block text-sm font-medium text-text-primary mb-1">
                  Client Email
                </label>
                <input
                  type="email"
                  id="clientEmail"
                  {...register('clientEmail')}
                  className="input w-full"
                  placeholder="john@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="jobSiteAddress" className="block text-sm font-medium text-text-primary mb-1">
                Job Site Address *
              </label>
              <input
                type="text"
                id="jobSiteAddress"
                {...register('jobSiteAddress', { required: 'Job site address is required' })}
                className="input w-full"
                placeholder="123 Main St, City, State 12345"
              />
              {errors.jobSiteAddress && (
                <p className="text-red-500 text-sm mt-1">{errors.jobSiteAddress.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-text-primary mb-1">
                Project Description
              </label>
              <textarea
                id="description"
                {...register('description')}
                className="input w-full h-24 resize-none"
                placeholder="Brief description of the work needed..."
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-text-primary">Job Site Photos</h2>
            <p className="text-sm text-text-secondary">
              Upload photos of the job site for AI analysis. Include multiple angles for better accuracy.
            </p>
            
            <ImageUpload
              images={images}
              onImagesChange={setImages}
              maxFiles={5}
            />
          </div>

          {/* Submit Button */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary flex-1"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 flex items-center justify-center space-x-2"
              disabled={loading || images.length === 0}
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={16} />
                  <span>Creating Project...</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Create & Analyze</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewProject