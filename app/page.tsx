'use client'

import { useState, useEffect } from 'react'
import { type RailwayProject, ProjectsResponseSchema } from '@/lib/schemas'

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

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Railway Projects</h1>

        {loading && (
          <div className="text-center py-8">
            <div className="text-lg">Loading projects...</div>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No projects found
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">
              Your Projects ({projects.length})
            </h2>
            <div className="grid gap-4">
              {projects.map(project => (
                <div
                  key={project.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-medium text-lg">{project.name}</h3>
                      <p className="text-sm text-gray-500">ID: {project.id}</p>
                    </div>
                    <div className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                      {project.id.slice(0, 8)}...
                    </div>
                  </div>

                  {project.services.edges.length > 0 && (
                    <div className="mt-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">
                        Services ({project.services.edges.length})
                      </h4>
                      <div className="space-y-2">
                        {project.services.edges.map(serviceEdge => {
                          const service = serviceEdge.node
                          return (
                            <div
                              key={service.id}
                              className="bg-gray-50 rounded p-2 text-sm"
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-medium">
                                  {service.name}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {service.id.slice(0, 8)}...
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && (
          <button
            onClick={fetchProjects}
            className="mt-6 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
          >
            Refresh Projects
          </button>
        )}
      </div>
    </main>
  )
}
