import { z } from 'zod'

// Railway Deployment schema
export const RailwayDeploymentSchema = z.object({
  id: z.string(),
  status: z.string(),
  createdAt: z.string(),
})

// Railway Service schema
export const RailwayServiceSchema = z.object({
  id: z.string(),
  name: z.string(),
  deployments: z.object({
    edges: z.array(
      z.object({
        node: RailwayDeploymentSchema,
      })
    ),
  }),
})

// Railway Project schema
export const RailwayProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  services: z.object({
    edges: z.array(
      z.object({
        node: RailwayServiceSchema,
      })
    ),
  }),
})

// API Response schema
export const ProjectsResponseSchema = z.object({
  projects: z.array(RailwayProjectSchema),
})

// GraphQL response schema for Railway API
export const RailwayGraphQLResponseSchema = z.object({
  data: z.object({
    me: z.object({
      id: z.string(),
      workspaces: z.array(
        z.object({
          id: z.string(),
          team: z.object({
            id: z.string(),
            projects: z.object({
              edges: z.array(
                z.object({
                  node: RailwayProjectSchema,
                })
              ),
            }),
          }),
        })
      ),
    }),
  }),
})

// Type exports
export type RailwayService = z.infer<typeof RailwayServiceSchema>
export type RailwayProject = z.infer<typeof RailwayProjectSchema>
export type ProjectsResponse = z.infer<typeof ProjectsResponseSchema>
export type RailwayGraphQLResponse = z.infer<
  typeof RailwayGraphQLResponseSchema
>
