'use client'

import { useState } from 'react'
import {
  TextInput,
  Button,
  Paper,
  Title,
  Stack,
  Select,
  Divider,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'

interface Project {
  id: string
  name: string
}

interface CreateServiceFormData {
  projectId: string
  name: string
  image: string
}

interface CreateServiceFormProps {
  projects: Project[]
  onServiceCreated?: () => void
}

export function CreateServiceForm({
  projects,
  onServiceCreated,
}: CreateServiceFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<CreateServiceFormData>({
    initialValues: {
      projectId: '',
      name: '',
      image: '',
    },
    validate: {
      projectId: value => (!value ? 'Please select a project' : null),
      name: value =>
        value.length < 2 ? 'Service name must be at least 2 characters' : null,
      image: value => (!value ? 'Please provide an image URL' : null),
    },
  })

  const handleSubmit = async (values: CreateServiceFormData) => {
    setLoading(true)
    try {
      const response = await fetch('/api/services/create', {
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

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create service')
      }

      notifications.show({
        title: 'Success!',
        message: `Service "${values.name}" created successfully`,
        color: 'green',
      })

      form.reset()

      // Refresh the services list
      if (onServiceCreated) {
        onServiceCreated()
      }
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
      className="w-full max-w-md bg-white border border-gray-200 rounded-3xl"
    >
      <div className="px-2 py-2">
        <Title order={2} mb="lg" className="text-center font-bold text-2xl">
          <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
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

            <div className="h-4"></div>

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

            <div className="h-2"></div>

            <Button
              type="submit"
              loading={loading}
              size="md"
              className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold py-3 px-6 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-[1.01] rounded-2xl"
            >
              {loading ? 'Creating Service...' : 'Create Service'}
            </Button>
          </Stack>
        </form>
      </div>
    </Paper>
  )
}
