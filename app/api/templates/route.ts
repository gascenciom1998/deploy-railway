import { NextResponse } from 'next/server'
import { z } from 'zod'

// Template schema
const TemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  image: z.string().nullable().optional(),
  category: z.string().optional(),
  isVerified: z.boolean().optional(),
  isApproved: z.boolean().optional(),
})

// Response schema
const TemplatesResponseSchema = z.object({
  templates: z.array(TemplateSchema),
})

export async function GET() {
  try {
    // Get the Railway API token from environment variables
    const railwayToken = process.env.RAILWAY_TOKEN

    if (!railwayToken) {
      return NextResponse.json(
        { error: 'Railway API token not configured' },
        { status: 500 }
      )
    }

    // Fetch templates from Railway GraphQL API
    const response = await fetch('https://backboard.railway.app/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: `
          query GetTemplates {
            templates {
              edges {
                node {
                  id
                  name
                  description
                  image
                  category
                  isVerified
                  isApproved
                }
              }
            }
          }
        `,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Railway API error response:', errorText)
      throw new Error(`Railway API responded with status: ${response.status}`)
    }

    const data = await response.json()

    if (data.errors) {
      console.error('GraphQL errors:', data.errors)
      throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`)
    }

    // Extract templates from the response
    const templates =
      data.data.templates?.edges?.map((edge: any) => edge.node) || []

    // Return all templates (removed filtering for approved/verified)
    const responseData = TemplatesResponseSchema.parse({
      templates: templates,
    })

    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Error fetching Railway templates:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    )
  }
}
