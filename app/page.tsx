'use client'

import { useEffect } from 'react'
import { RailwayDataTable } from './data-table'
import { CreateProjectForm } from './create-project-form'
import { CreateServiceForm } from './create-service-form'
import { ServicesProvider, useServices } from './contexts/services-context'

function HomeContent() {
  const { services, loading, error, fetchServices } = useServices()

  useEffect(() => {
    fetchServices()
  }, [fetchServices])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Railway projects...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline"> {error}</span>
          </div>
          <button
            onClick={fetchServices}
            className="bg-emerald-500 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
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
              data={services}
              onServiceUpdated={fetchServices}
            />
          </div>
        </div>

        <div className="flex justify-center w-full max-w-6xl mx-auto gap-8">
          <CreateProjectForm />
          <CreateServiceForm />
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <ServicesProvider>
      <HomeContent />
    </ServicesProvider>
  )
}
