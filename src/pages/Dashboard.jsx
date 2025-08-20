import React from 'react'
import { Link } from 'react-router-dom'
import { Plus, FolderOpen, FileText, Clock, DollarSign } from 'lucide-react'
import { useProjects } from '../contexts/ProjectContext'

const Dashboard = () => {
  const { projects, loading } = useProjects()

  const stats = {
    totalProjects: projects.length,
    totalEstimates: projects.reduce((sum, project) => sum + (project.estimates?.length || 0), 0),
    recentProjects: projects.slice(0, 3),
    totalValue: projects.reduce((sum, project) => {
      const projectValue = project.estimates?.reduce((estSum, estimate) => estSum + (estimate.total_cost || 0), 0) || 0
      return sum + projectValue
    }, 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="container py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-secondary mt-1">Welcome back! Here's an overview of your projects.</p>
        </div>
        <Link to="/projects/new" className="btn-primary flex items-center space-x-2">
          <Plus size={20} />
          <span>New Project</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FolderOpen className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{stats.totalProjects}</p>
              <p className="text-sm text-text-secondary">Total Projects</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileText className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{stats.totalEstimates}</p>
              <p className="text-sm text-text-secondary">Estimates Created</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-accent/10 rounded-lg">
              <DollarSign className="text-accent" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">
                ${stats.totalValue.toLocaleString()}
              </p>
              <p className="text-sm text-text-secondary">Total Value</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Clock className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">
                {projects.filter(p => {
                  const today = new Date()
                  const projectDate = new Date(p.created_at)
                  const diffTime = Math.abs(today - projectDate)
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
                  return diffDays <= 7
                }).length}
              </p>
              <p className="text-sm text-text-secondary">This Week</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="card">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-text-primary">Recent Projects</h2>
            <Link to="/projects" className="text-primary hover:underline text-sm">
              View All
            </Link>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="p-12 text-center">
            <FolderOpen className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-text-primary mb-2">No projects yet</h3>
            <p className="text-text-secondary mb-6">
              Get started by creating your first project and uploading job site photos.
            </p>
            <Link to="/projects/new" className="btn-primary">
              Create Your First Project
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {stats.recentProjects.map((project) => (
              <Link
                key={project.project_id}
                to={`/projects/${project.project_id}`}
                className="block p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-text-primary">
                      {project.client_name}
                    </h3>
                    <p className="text-sm text-text-secondary mt-1">
                      {project.job_site_address}
                    </p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-xs text-text-secondary">
                        {new Date(project.created_at).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {project.estimates?.length || 0} estimates
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-text-primary">
                      ${(project.estimates?.reduce((sum, est) => sum + (est.total_cost || 0), 0) || 0).toLocaleString()}
                    </p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      project.status === 'completed' ? 'bg-green-100 text-green-800' :
                      project.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {project.status || 'Draft'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard