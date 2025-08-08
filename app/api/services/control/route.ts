import { NextResponse } from 'next/server'
import { z } from 'zod'

// Validation schema for the request body
const ServiceControlSchema = z.object({
  action: z.enum(['cancel', 'delete']),
  // For delete
  serviceId: z.string().min(1).optional(),
  environmentId: z.string().optional(),
  // For cancel deployment
  deploymentId: z.string().min(1).optional(),
})

export async function POST(request: Request) {
  try {
    const railwayToken = process.env.RAILWAY_TOKEN
    if (!railwayToken) {
      return NextResponse.json(
        { error: 'Railway API token not configured' },
        { status: 500 }
      )
    }

    // Parse and validate the request body
    const body = await request.json()
    const validatedData = ServiceControlSchema.parse(body)

    // Determine which mutation to use based on the action
    let mutation = ''
    let variables: Record<string, unknown> = {}

    if (validatedData.action === 'cancel') {
      if (!validatedData.deploymentId) {
        return NextResponse.json(
          { error: 'deploymentId is required to cancel a deployment' },
          { status: 400 }
        )
      }
      mutation = `
        mutation CancelDeployment($id: String!) {
          deploymentCancel(id: $id)
        }
      `
      variables = { id: validatedData.deploymentId }
    } else {
      if (!validatedData.serviceId) {
        return NextResponse.json(
          { error: 'serviceId is required to delete a service' },
          { status: 400 }
        )
      }
      mutation = `
        mutation DeleteService($id: String!, $environmentId: String) {
          serviceDelete(id: $id, environmentId: $environmentId)
        }
      `
      variables = {
        id: validatedData.serviceId,
        environmentId: validatedData.environmentId ?? null,
      }
    }

    // Call Railway GraphQL API
    const response = await fetch('https://backboard.railway.app/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: mutation,
        variables,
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
      throw new Error(data.errors[0]?.message || 'GraphQL operation failed')
    }

    // Return the operation result
    return NextResponse.json({
      success: true,
      result:
        validatedData.action === 'cancel'
          ? data.data.deploymentCancel // Boolean
          : data.data.serviceDelete, // Boolean
    })
  } catch (error) {
    console.error('Error controlling Railway service:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Operation failed' },
      { status: 500 }
    )
  }
}
