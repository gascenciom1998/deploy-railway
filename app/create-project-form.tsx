'use client'

import { useState } from 'react'
import {
  TextInput,
  Button,
  Paper,
  Title,
  Stack,
  Textarea,
  Divider,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'

interface CreateProjectFormData {
  name: string
  description: string
}

interface CreateProjectFormProps {
  onProjectCreated?: () => void
}

export function CreateProjectForm({
  onProjectCreated,
}: CreateProjectFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<CreateProjectFormData>({
    initialValues: {
      name: '',
      description: '',
    },
    validate: {
      name: value =>
        value.length < 2 ? 'Project name must be at least 2 characters' : null,
    },
  })

  const handleSubmit = async (values: CreateProjectFormData) => {
    setLoading(true)
    try {
      const response = await fetch('/api/projects/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: values.name,
          description: values.description || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create project')
      }

      notifications.show({
        title: 'Success!',
        message: `Project "${values.name}" created successfully`,
        color: 'green',
      })

      form.reset()

      // Refresh the projects list
      if (onProjectCreated) {
        onProjectCreated()
      }
    } catch (error) {
      console.error('Error creating project:', error)
      notifications.show({
        title: 'Error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to create project. Please try again.',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Paper
      shadow="xl"
      p="xl"
      className="w-full max-w-md bg-white border border-gray-200 rounded-3xl"
    >
      <div className="px-2 py-2">
        <Title order={2} mb="lg" className="text-center font-bold text-2xl">
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Create New Project
          </span>
        </Title>

        <Divider mb="lg" color="gray.2" />

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="lg">
            <TextInput
              label="Project Name"
              placeholder="e.g., my-awesome-project"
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
                    borderColor: '#3b82f6',
                    boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.1)',
                  },
                },
              }}
              {...form.getInputProps('name')}
            />

            <Textarea
              label="Description"
              placeholder="Describe what this project is for..."
              minRows={4}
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
                    borderColor: '#3b82f6',
                    boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.1)',
                  },
                },
              }}
              {...form.getInputProps('description')}
            />

            <Button
              type="submit"
              loading={loading}
              size="md"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-[1.01] rounded-2xl"
            >
              {loading ? 'Creating Project...' : 'Create Project'}
            </Button>
          </Stack>
        </form>
      </div>
    </Paper>
  )
}
