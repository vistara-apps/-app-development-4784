import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, Download, Send, Eye, Edit3, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { generatePDF } from '../lib/pdf'
import toast from 'react-hot-toast'

const ProjectDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [estimates, setEstimates] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEstimate, setSelectedEstimate] = useState(null)

  useEffect(() => {
    fetchProjectDetails()
  }, [id])

  const fetchProjectDetails = async () => {
    try {
      // Fetch project
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('project_id', id)
        .single()

      if (projectError) throw projectError

      // Fetch estimates
      const { data: estimatesData, error: estimatesError } = await supabase
        .from('estimates')
        .select('*')
        .eq('project_id', id)
        .order('created_at', { ascending: false })

      if (estimatesError) throw estimatesError

      setProject(projectData)
      setEstimates(estimatesData || [])
      if (estimatesData && estimatesData.length > 0) {
        setSelectedEstimate(estimatesData[0])
      }
    } catch (error) {
      console.error('Error fetching project:', error)
      toast.error('Failed to load project details')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = async (estimate) => {
    try {
      const pdfBlob = await generatePDF(project, estimate)
      const url = URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `estimate-${project.client_name}-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      toast.success('PDF downloaded successfully')
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast.error('Failed to generate PDF')
    }
  }

  const handleSendEstimate = async (estimate) => {
    if (!project.client_email) {
      toast.error('Client email is required to send estimate')
      return
    }

    try {
      // In a real app, you would send this to your backend to handle email sending
      toast.success(`Estimate sent to ${project.client_email}`)
      
      // Update estimate status
      const { error } = await supabase
        .from('estimates')
        .update({ status: 'sent', sent_at: new Date().toISOString() })
        .eq('estimate_id', estimate.estimate_id)

      if (error) throw error
      
      await fetchProjectDetails()
    } catch (error) {
      console.error('Error sending estimate:', error)
      toast.error('Failed to send estimate')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="container py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-text-primary mb-4">Project not found</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-8 animate-fade-in">
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-text-primary">{project.client_name}</h1>
          <p className="text-text-secondary">{project.job_site_address}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Project Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Project Information</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-text-secondary">Client</label>
                <p className="text-text-primary">{project.client_name}</p>
              </div>
              {project.client_email && (
                <div>
                  <label className="text-sm font-medium text-text-secondary">Email</label>
                  <p className="text-text-primary">{project.client_email}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-text-secondary">Address</label>
                <p className="text-text-primary">{project.job_site_address}</p>
              </div>
              {project.description && (
                <div>
                  <label className="text-sm font-medium text-text-secondary">Description</label>
                  <p className="text-text-primary">{project.description}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-text-secondary">Created</label>
                <p className="text-text-primary">
                  {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Estimates List */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Estimates</h2>
            {estimates.length === 0 ? (
              <p className="text-text-secondary">No estimates generated yet.</p>
            ) : (
              <div className="space-y-2">
                {estimates.map((estimate) => (
                  <button
                    key={estimate.estimate_id}
                    onClick={() => setSelectedEstimate(estimate)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedEstimate?.estimate_id === estimate.estimate_id
                        ? 'bg-primary/5 border-primary'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">
                        {estimate.estimate_name || 'Untitled Estimate'}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        estimate.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                        estimate.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {estimate.status || 'Draft'}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary mt-1">
                      ${(estimate.total_cost || 0).toLocaleString()} • {new Date(estimate.created_at).toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Estimate Details */}
        <div className="lg:col-span-2">
          {selectedEstimate ? (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-text-primary">
                  {selectedEstimate.estimate_name || 'Estimate Details'}
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleDownloadPDF(selectedEstimate)}
                    className="btn-outline flex items-center space-x-2"
                  >
                    <Download size={16} />
                    <span>PDF</span>
                  </button>
                  {project.client_email && (
                    <button
                      onClick={() => handleSendEstimate(selectedEstimate)}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Send size={16} />
                      <span>Send</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Materials */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Materials</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 text-sm font-medium text-text-secondary">Item</th>
                        <th className="text-left py-2 text-sm font-medium text-text-secondary">Qty</th>
                        <th className="text-left py-2 text-sm font-medium text-text-secondary">Unit Cost</th>
                        <th className="text-right py-2 text-sm font-medium text-text-secondary">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedEstimate.materials && selectedEstimate.materials.length > 0 ? (
                        selectedEstimate.materials.map((material, index) => (
                          <tr key={index} className="border-b border-gray-100">
                            <td className="py-3">
                              <div>
                                <p className="font-medium text-text-primary">{material.name}</p>
                                {material.description && (
                                  <p className="text-sm text-text-secondary">{material.description}</p>
                                )}
                              </div>
                            </td>
                            <td className="py-3 text-text-primary">
                              {material.quantity} {material.unit}
                            </td>
                            <td className="py-3 text-text-primary">
                              ${(material.unitCost || 0).toFixed(2)}
                            </td>
                            <td className="py-3 text-right font-medium text-text-primary">
                              ${(material.totalCost || 0).toFixed(2)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="py-4 text-center text-text-secondary">
                            No materials listed
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Labor */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Labor</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-text-primary">
                        Labor Hours: {selectedEstimate.labor_hours || 0}
                      </p>
                      <p className="text-sm text-text-secondary">
                        {selectedEstimate.ai_analysis?.labor?.description || 'Standard labor estimate'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-text-primary">
                        ${(selectedEstimate.labor_cost || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-text-primary">Total Estimate</span>
                  <span className="text-2xl font-bold text-primary">
                    ${(selectedEstimate.total_cost || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* AI Analysis Notes */}
              {selectedEstimate.ai_analysis?.notes && (
                <div className="mt-6 bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-text-primary mb-2">AI Analysis Notes</h4>
                  <p className="text-sm text-text-secondary">{selectedEstimate.ai_analysis.notes}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card p-12 text-center">
              <FileText className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No estimate selected</h3>
              <p className="text-text-secondary">
                Select an estimate from the sidebar to view details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectDetails