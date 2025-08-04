'use client'

import { useState } from 'react'
import { TextInput, Button, Paper, Title, Stack, Textarea } from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'

interface CreateProjectFormData {
  name: string
  description: string
}

export function CreateProjectForm() {
  const [loading, setLoading] = useState(false)

  const form = useForm<CreateProjectFormData>({
    initialValues: {
      name: '',
      description: '',
    },
    validate: {
      name: value =>
        value.length < 2 ? 'Project name must be at least 2 characters' : null,
      description: value =>
        value.length < 10 ? 'Description must be at least 10 characters' : null,
    },
  })

  const handleSubmit = async (values: CreateProjectFormData) => {
    setLoading(true)
    try {
      // TODO: Implement actual API call to create project
      console.log('Creating project:', values)

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      notifications.show({
        title: 'Success!',
        message: `Project "${values.name}" created successfully`,
        color: 'green',
      })

      form.reset()
    } catch (error) {
      notifications.show({
        title: 'Error',
        message: 'Failed to create project. Please try again.',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Paper shadow="sm" p="md" className="w-80">
      <Title order={3} mb="md" className="text-gray-800">
        Create New Project
      </Title>

      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Project Name"
            placeholder="Enter project name"
            required
            {...form.getInputProps('name')}
          />

          <Textarea
            label="Description"
            placeholder="Enter project description"
            required
            minRows={3}
            {...form.getInputProps('description')}
          />

          <Button
            type="submit"
            loading={loading}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            Create Project
          </Button>
        </Stack>
      </form>
    </Paper>
  )
}
