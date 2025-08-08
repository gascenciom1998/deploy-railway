'use client'

import { useState, useEffect } from 'react'
import { TextInput, Button, Paper, Title, Stack, Divider } from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { useServices } from './contexts/services-context'

interface ServiceWithProject {
  id: string
  name: string
  projectId: string
  projectName: string
  deploymentStatus?: string
  latestDeploymentId?: string
}

interface Project {
  id: string
  name: string
}

interface Template {
  id: string
  name: string
  description?: string
  image?: string
  category?: string
  isVerified?: boolean
  isApproved?: boolean
}

interface CreateServiceFormData {
  projectId: string
  name: string
  image: string
  templateId: string
  sourceType: 'image' | 'template'
}

export function CreateServiceForm() {
  const { services, addService } = useServices()

  // Extract unique projects from services
  const projects = Array.from(
    new Map(
      services.map((service: ServiceWithProject) => [
        service.projectId,
        { id: service.projectId, name: service.projectName },
      ])
    ).values()
  ) as Project[]
  const [loading, setLoading] = useState(false)
  const [templates, setTemplates] = useState<Template[]>([])
  const [loadingTemplates, setLoadingTemplates] = useState(false)
  const [templateSearch, setTemplateSearch] = useState('')

  const form = useForm<CreateServiceFormData>({
    initialValues: {
      projectId: '',
      name: '',
      image: '',
      templateId: '',
      sourceType: 'image',
    },
    validate: {
      projectId: value => (!value ? 'Please select a project' : null),
      name: value =>
        value.length < 2 ? 'Service name must be at least 2 characters' : null,
      image: (value, values) => {
        if (values.sourceType === 'image' && !value) {
          return 'Please provide an image URL'
        }
        return null
      },
      templateId: (value, values) => {
        if (values.sourceType === 'template' && !value) {
          return 'Please select a template'
        }
        return null
      },
    },
  })

  // Filter templates based on search
  const filteredTemplates = templates.filter(
    template =>
      template.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
      (template.description &&
        template.description
          .toLowerCase()
          .includes(templateSearch.toLowerCase())) ||
      (template.category &&
        template.category.toLowerCase().includes(templateSearch.toLowerCase()))
  )

  // Fetch templates on component mount
  useEffect(() => {
    const fetchTemplates = async () => {
      setLoadingTemplates(true)
      try {
        const response = await fetch('/api/templates')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch templates')
        }

        setTemplates(data.templates || [])
      } catch (error) {
        console.error('Error fetching templates:', error)
        notifications.show({
          title: 'Error',
          message: 'Failed to fetch templates',
          color: 'red',
        })
        setTemplates([])
      } finally {
        setLoadingTemplates(false)
      }
    }

    fetchTemplates()
  }, [])

  const handleSubmit = async (values: CreateServiceFormData) => {
    setLoading(true)
    try {
      const data: Response = await (async () => {
        if (values.sourceType === 'template') {
          // Deploy template
          const res = await fetch('/api/templates/deploy', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              templateId: values.templateId,
              projectId: values.projectId,
              name: values.name,
            }),
          })
          return res
        } else {
          // Create service with Docker image
          const res = await fetch('/api/services/create', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              projectId: values.projectId,
              name: values.name,
              image: values.image,
            }),
          })
          return res
        }
      })()

      const responseData = await data.json()

      if (!data.ok) {
        throw new Error(responseData.error || 'Failed to create service')
      }

      // Add the new service to the context
      const newService = {
        id: responseData.service.id,
        name: responseData.service.name,
        projectId: responseData.service.projectId,
        projectName:
          projects.find(p => p.id === responseData.service.projectId)?.name ||
          'Unknown Project',
        deploymentStatus: 'INITIALIZING',
        latestDeploymentId: undefined,
      }

      addService(newService)
      form.reset()
    } catch (error) {
      console.error('Error creating service:', error)
      notifications.show({
        title: 'Error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to create service. Please try again.',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  const projectOptions = projects.map(project => ({
    value: project.id,
    label: `${project.name} (${project.id})`,
  }))

  return (
    <Paper
      shadow="xl"
      p="xl"
      className="w-full max-w-md bg-white/90 backdrop-blur-sm border border-white/20 rounded-3xl shadow-2xl"
    >
      <div className="px-2 py-2">
        <Title order={2} mb="lg" className="text-center font-bold text-2xl">
          <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
            Create New Service
          </span>
        </Title>

        <Divider mb="lg" color="gray.2" />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="lg">
            <div>
              <label className="block font-semibold text-sm text-gray-700 mb-2">
                Project *
              </label>
              <select
                className="w-full px-5 py-4 text-base bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-500 hover:bg-gray-100 transition-colors"
                value={form.values.projectId}
                onChange={e => form.setFieldValue('projectId', e.target.value)}
                required
              >
                <option value="">Select a project</option>
                {projectOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <TextInput
              label="Service Name"
              placeholder="e.g., my-service"
              required
              size="md"
              variant="filled"
              styles={{
                label: {
                  fontWeight: 600,
                  marginBottom: 8,
                  color: '#1f2937',
                  fontSize: '14px',
                },
                input: {
                  fontSize: '16px',
                  padding: '16px 20px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '20px !important',
                  '&:hover': {
                    backgroundColor: '#f1f5f9',
                    borderColor: '#cbd5e1',
                  },
                  '&:focus': {
                    backgroundColor: '#ffffff',
                    borderColor: '#10b981',
                    boxShadow: '0 0 0 4px rgba(16, 185, 129, 0.1)',
                  },
                },
              }}
              {...form.getInputProps('name')}
            />

            <div>
              <label className="block font-semibold text-sm text-gray-700 mb-2">
                Source Type *
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={`flex-1 px-4 py-2 rounded-xl font-medium transition-all ${
                    form.values.sourceType === 'image'
                      ? 'bg-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => {
                    form.setFieldValue('sourceType', 'image')
                    form.setFieldValue('templateId', '')
                  }}
                >
                  Docker Image
                </button>
                <button
                  type="button"
                  className={`flex-1 px-4 py-2 rounded-xl font-medium transition-all ${
                    form.values.sourceType === 'template'
                      ? 'bg-purple-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => {
                    form.setFieldValue('sourceType', 'template')
                    form.setFieldValue('image', '')
                  }}
                >
                  Template
                </button>
              </div>
            </div>

            {form.values.sourceType === 'image' ? (
              <TextInput
                label="Docker Image"
                placeholder="e.g., hello-world"
                required
                size="md"
                variant="filled"
                styles={{
                  label: {
                    fontWeight: 600,
                    marginBottom: 8,
                    color: '#1f2937',
                    fontSize: '14px',
                  },
                  input: {
                    fontSize: '16px',
                    padding: '16px 20px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '20px !important',
                    '&:hover': {
                      backgroundColor: '#f1f5f9',
                      borderColor: '#cbd5e1',
                    },
                    '&:focus': {
                      backgroundColor: '#ffffff',
                      borderColor: '#10b981',
                      boxShadow: '0 0 0 4px rgba(16, 185, 129, 0.1)',
                    },
                  },
                }}
                {...form.getInputProps('image')}
              />
            ) : (
              <div>
                <label className="block font-semibold text-sm text-gray-700 mb-2">
                  Template *
                </label>
                <TextInput
                  placeholder="Search templates..."
                  value={templateSearch}
                  onChange={e => setTemplateSearch(e.target.value)}
                  className="mb-2"
                  size="md"
                  variant="filled"
                  styles={{
                    input: {
                      fontSize: '16px',
                      padding: '12px 16px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px !important',
                      '&:hover': {
                        backgroundColor: '#f1f5f9',
                        borderColor: '#cbd5e1',
                      },
                      '&:focus': {
                        backgroundColor: '#ffffff',
                        borderColor: '#a855f7',
                        boxShadow: '0 0 0 4px rgba(168, 85, 247, 0.1)',
                      },
                    },
                  }}
                />
                <select
                  className="w-full px-5 py-4 text-base bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-purple-100 focus:border-purple-500 hover:bg-gray-100 transition-colors"
                  value={form.values.templateId}
                  onChange={e =>
                    form.setFieldValue('templateId', e.target.value)
                  }
                  disabled={loadingTemplates}
                  required
                >
                  <option value="">
                    {loadingTemplates
                      ? 'Loading templates...'
                      : 'Select a template'}
                  </option>
                  {filteredTemplates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="h-2"></div>

            <Button
              type="submit"
              loading={loading}
              size="md"
              className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 text-white font-semibold py-3 px-6 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-[1.01] rounded-2xl"
            >
              {loading ? 'Creating Service...' : 'Create Service'}
            </Button>
          </Stack>
        </form>
      </div>
    </Paper>
  )
}
