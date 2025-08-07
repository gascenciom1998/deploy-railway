import { NextResponse } from 'next/server'
import {
  RailwayGraphQLResponseSchema,
  ProjectsResponseSchema,
  type RailwayProject,
} from '@/lib/schemas'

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

    // Fetch projects from Railway API
    const response = await fetch('https://backboard.railway.app/graphql/v2', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${railwayToken}`,
      },
      body: JSON.stringify({
        query: `
          query MyProjects {
            me {
              id
              workspaces {
                id
                team {
                  id
                  projects {
                    edges {
                      node {
                        id
                        name
                        services {
                          edges {
                            node {
                              id
                              name
                              deployments {
                                edges {
                                  node {
                                    id
                                    status
                                    createdAt
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        `,
      }),
    })

    if (!response.ok) {
      throw new Error(`Railway API responded with status: ${response.status}`)
    }

    const data = await response.json()

    if (data.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`)
    }

    // Validate the GraphQL response with Zod
    const validatedData = RailwayGraphQLResponseSchema.parse(data)

    // Extract projects from the nested structure
    const projects: RailwayProject[] = []

    validatedData.data.me.workspaces.forEach(workspace => {
      workspace.team.projects.edges.forEach(edge => {
        projects.push(edge.node)
      })
    })

    // Validate the final response
    const responseData = ProjectsResponseSchema.parse({ projects })

    return NextResponse.json(responseData)
  } catch (error) {
    console.error('Error fetching Railway projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}
