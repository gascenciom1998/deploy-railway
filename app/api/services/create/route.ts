import { NextResponse } from 'next/server'
import { z } from 'zod'

// Validation schema for the request body
const CreateServiceSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  name: z.string().min(2, 'Service name must be at least 2 characters'),
  image: z.string().min(1, 'Docker image is required'),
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
    const validatedData = CreateServiceSchema.parse(body)

    // Create service using Railway GraphQL API
    const response = await fetch('https://backboard.railway.app/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: `
          mutation CreateService($projectId: String!, $name: String!, $image: String!) {
            serviceCreate(input: {
              projectId: $projectId,
              name: $name,
              source: {
                image: $image
              }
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
          image: validatedData.image,
        },
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Railway API error response:', errorText)
      throw new Error(`Railway API responded with status: ${response.status}`)
    }

    const data = await response.json()
    console.log('Railway API response:', JSON.stringify(data, null, 2))

    if (data.errors) {
      console.error('GraphQL errors:', data.errors)

      // Extract user-friendly error messages
      const errorMessages = data.errors
        .map((error: any) => {
          if (error.message === 'Service name must be unique in the project') {
            return 'A service with this name already exists in the selected project. Please choose a different name.'
          }
          return error.message || 'An error occurred while creating the service'
        })
        .join(', ')

      throw new Error(errorMessages)
    }

    // Return the created service data
    return NextResponse.json({
      success: true,
      service: data.data.serviceCreate,
    })
  } catch (error) {
    console.error('Error creating Railway service:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create service' },
      { status: 500 }
    )
  }
}
