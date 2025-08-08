import { NextResponse } from 'next/server'
import { z } from 'zod'

// Validation schema for the request body
const DeployTemplateSchema = z.object({
  templateId: z.string().min(1, 'Template ID is required'),
  projectId: z.string().min(1, 'Project ID is required'),
  name: z.string().min(2, 'Service name must be at least 2 characters'),
})

export async function POST(request: Request) {
  try {
    // Get the Railway API token from environment variables
    const railwayToken = process.env.RAILWAY_TOKEN

    if (!railwayToken) {
      return NextResponse.json(
        { error: 'Railway API token not configured' },
        { status: 500 }
      )
    }

    // Parse and validate the request body
    const body = await request.json()
    const validatedData = DeployTemplateSchema.parse(body)

    // Deploy template using Railway GraphQL API
    const mutationBody = {
      query: `
        mutation CreateServiceFromTemplate($projectId: String!, $name: String!, $templateServiceId: String!) {
          serviceCreate(input: {
            projectId: $projectId,
            name: $name,
            templateServiceId: $templateServiceId
          }) {
            id
            name
            projectId
          }
        }
      `,
      variables: {
        projectId: validatedData.projectId,
        name: validatedData.name,
        templateServiceId: validatedData.templateId,
      },
    }

    const response = await fetch('https://backboard.railway.app/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify(mutationBody),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Railway API error response:', errorText)
      throw new Error(`Railway API responded with status: ${response.status}`)
    }

    const data = await response.json()

    if (data.errors) {
      console.error('GraphQL errors:', data.errors)

      // Extract user-friendly error messages
      const errorMessages = data.errors
        .map((error: any) => {
          if (error.message === 'Service name must be unique in the project') {
            return 'A service with this name already exists in the selected project. Please choose a different name.'
          }
          if (error.message === 'Problem processing request') {
            return 'Invalid template ID or project ID. Please check your selection and try again.'
          }
          return (
            error.message || 'An error occurred while deploying the template'
          )
        })
        .join(', ')

      throw new Error(errorMessages)
    }

    // Return the deployed service data
    return NextResponse.json({
      success: true,
      service: data.data.serviceCreate,
    })
  } catch (error) {
    console.error('Error deploying Railway template:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to deploy template' },
      { status: 500 }
    )
  }
}
