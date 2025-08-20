import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const ProjectContext = createContext({})

export const useProjects = () => {
  const context = useContext(ProjectContext)
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider')
  }
  return context
}

export const ProjectProvider = ({ children }) => {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchProjects = async () => {
    if (!user) return

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          estimates (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const createProject = async (projectData) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert([
          {
            ...projectData,
            user_id: user.id,
          }
        ])
        .select()
        .single()

      if (error) throw error
      
      await fetchProjects()
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const updateProject = async (projectId, updates) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('project_id', projectId)
        .select()
        .single()

      if (error) throw error
      
      await fetchProjects()
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const deleteProject = async (projectId) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('project_id', projectId)

      if (error) throw error
      
      await fetchProjects()
      return { error: null }
    } catch (error) {
      return { error }
    }
  }

  useEffect(() => {
    if (user) {
      fetchProjects()
    } else {
      setProjects([])
    }
  }, [user])

  const value = {
    projects,
    loading,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  }

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  )
}