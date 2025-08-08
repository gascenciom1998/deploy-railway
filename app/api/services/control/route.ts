import { NextResponse } from 'next/server'
import { z } from 'zod'
import { ServiceControlSchema } from '@/lib/schemas'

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
      mutation = `
        mutation CancelDeployment($id: String!) {
          deploymentCancel(id: $id)
        }
      `
      variables = { id: validatedData.deploymentId }
    } else {
      mutation = `
        mutation DeleteService($id: String!) {
          serviceDelete(id: $id)
        }
      `
      variables = {
        id: validatedData.serviceId,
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
