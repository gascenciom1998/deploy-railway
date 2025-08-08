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

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Railway Projects & Services
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            View and manage all your Railway projects and their associated
            services in one place
          </p>
        </div>

        {loading && (
          <div className="text-center py-16">
            <div className="inline-flex items-center space-x-2 text-lg text-gray-600">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span>Loading projects and services...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl shadow-sm">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <strong>Error:</strong> {error}
              </div>
            </div>
          </div>
        )}

        {!loading && !error && servicesData.length > 0 && (
          <div className="space-y-8">
            <div className="flex justify-center">
              <div className="w-full max-w-6xl">
                <div className="mb-6 text-center">
                  <div className="inline-flex items-center px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
                    <span className="text-sm font-medium text-gray-700">
                      {servicesData.length} services across {projects.length}{' '}
                      projects
                    </span>
                  </div>
                </div>
                <RailwayDataTable
                  data={servicesData}
                  onServiceUpdated={fetchProjects}
                />
              </div>
            </div>

            {/* Forms - Below Table, Side by Side */}
            <div className="flex justify-center">
              <div className="flex justify-between w-full max-w-6xl gap-8">
                <CreateProjectForm onProjectCreated={fetchProjects} />
                <CreateServiceForm
                  projects={projects}
                  onServiceCreated={fetchProjects}
                />
              </div>
            </div>
          </div>
        )}

        {/* Create Project Form - When no data */}
        {!loading && !error && servicesData.length === 0 && (
          <div className="flex justify-center">
            <div className="flex justify-start w-full max-w-6xl">
              <CreateProjectForm onProjectCreated={fetchProjects} />
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
