'use client'

import { useState, useEffect } from 'react'
import { type RailwayProject, ProjectsResponseSchema } from '@/lib/schemas'
import { RailwayDataTable } from './data-table'
import { CreateProjectForm } from './create-project-form'
import { CreateServiceForm } from './create-service-form'

export default function Home() {
  const [projects, setProjects] = useState<RailwayProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/projects')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch projects')
      }

      // Validate the response with Zod
      const validatedData = ProjectsResponseSchema.parse(data)
      setProjects(validatedData.projects)
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('An error occurred')
      }
    } finally {
      setLoading(false)
    }
  }

  // Transform projects data into flattened services for the data table
  const servicesData = projects.flatMap(project =>
    project.services.edges.map(serviceEdge => {
      const service = serviceEdge.node
      // Get the latest deployment
      const latestDeployment = service.deployments.edges[0]?.node

      return {
        id: service.id,
        name: service.name,
        projectId: project.id,
        projectName: project.name,
        deploymentStatus: latestDeployment?.status,
        latestDeploymentId: latestDeployment?.id,
      }
    })
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Railway projects...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline"> {error}</span>
          </div>
          <button
            onClick={fetchProjects}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Railway Service Manager
          </h1>
          <p className="text-gray-600">
            Manage your Railway projects and services
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="w-full max-w-6xl">
            <RailwayDataTable
              data={servicesData}
              onServiceUpdated={fetchProjects}
            />
          </div>
        </div>

        <div className="flex justify-between w-full max-w-6xl gap-8">
          <CreateProjectForm onProjectCreated={fetchProjects} />
          <CreateServiceForm
            projects={projects}
            onServiceCreated={fetchProjects}
          />
        </div>
      </div>
    </div>
  )
}
