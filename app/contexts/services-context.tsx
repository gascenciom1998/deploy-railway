'use client'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react'
import { type RailwayProject, ProjectsResponseSchema } from '@/lib/schemas'

interface ServiceWithProject {
  id: string
  name: string
  projectId: string
  projectName: string
  deploymentStatus?: string
  latestDeploymentId?: string
}

interface ServicesContextType {
  services: ServiceWithProject[]
  loading: boolean
  error: string | null
  fetchServices: () => Promise<void>
  addService: (service: ServiceWithProject) => void
  removeService: (serviceId: string) => void
  updateServiceStatus: (serviceId: string, status: string) => void
  setServiceRemoving: (serviceId: string, removing: boolean) => void
}

const ServicesContext = createContext<ServicesContextType | undefined>(
  undefined
)

export function ServicesProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<ServiceWithProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchServices = useCallback(async () => {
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

      // Transform projects data into flattened services
      const servicesData = validatedData.projects.flatMap(project =>
        project.services.edges.map(serviceEdge => {
          const service = serviceEdge.node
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

      setServices(servicesData)
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('An error occurred')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const addService = useCallback((service: ServiceWithProject) => {
    setServices(prev => [...prev, service])
  }, [])

  const removeService = useCallback((serviceId: string) => {
    setServices(prev => prev.filter(service => service.id !== serviceId))
  }, [])

  const updateServiceStatus = useCallback(
    (serviceId: string, status: string) => {
      setServices(prev =>
        prev.map(service =>
          service.id === serviceId
            ? { ...service, deploymentStatus: status }
            : service
        )
      )
    },
    []
  )

  const setServiceRemoving = useCallback(
    (serviceId: string, removing: boolean) => {
      setServices(prev =>
        prev.map(service =>
          service.id === serviceId
            ? {
                ...service,
                deploymentStatus: removing
                  ? 'REMOVING'
                  : service.deploymentStatus,
              }
            : service
        )
      )
    },
    []
  )

  return (
    <ServicesContext.Provider
      value={{
        services,
        loading,
        error,
        fetchServices,
        addService,
        removeService,
        updateServiceStatus,
        setServiceRemoving,
      }}
    >
      {children}
    </ServicesContext.Provider>
  )
}

export function useServices() {
  const context = useContext(ServicesContext)
  if (context === undefined) {
    throw new Error('useServices must be used within a ServicesProvider')
  }
  return context
}
