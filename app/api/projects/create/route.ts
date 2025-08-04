import { NextResponse } from 'next/server'
import { z } from 'zod'

// Validation schema for the request body
const CreateProjectSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters'),
  description: z.string().optional(),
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
    const validatedData = CreateProjectSchema.parse(body)

    // Create project using Railway GraphQL API
    const response = await fetch('https://backboard.railway.app/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: `
          mutation CreateProject($name: String!, $description: String) {
            projectCreate(input: { name: $name, description: $description }) {
              id
              name
              description
            }
          }
        `,
        variables: {
          name: validatedData.name,
          description: validatedData.description || '',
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
      throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`)
    }

    // Return the created project data
    return NextResponse.json({
      success: true,
      project: data.data.projectCreate,
    })
  } catch (error) {
    console.error('Error creating Railway project:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}
