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

// Create Project schema
export const CreateProjectSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters'),
  description: z.string().optional(),
})

// Create Service schema
export const CreateServiceSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  name: z.string().min(2, 'Service name must be at least 2 characters'),
  image: z.string().min(1, 'Image is required'),
})

// Service Control schema
export const ServiceControlSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('cancel'),
    deploymentId: z.string().min(1, 'Deployment ID is required'),
  }),
  z.object({
    action: z.literal('delete'),
    serviceId: z.string().min(1, 'Service ID is required'),
  }),
])

// Template schema
export const TemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  image: z.string().nullable().optional(),
  category: z.string().optional(),
  isVerified: z.boolean().optional(),
  isApproved: z.boolean().optional(),
})

// Templates Response schema
export const TemplatesResponseSchema = z.object({
  templates: z.array(TemplateSchema),
})

// Deploy Template schema
export const DeployTemplateSchema = z.object({
  templateId: z.string().min(1, 'Template ID is required'),
  projectId: z.string().min(1, 'Project ID is required'),
  name: z.string().min(2, 'Service name must be at least 2 characters'),
})

// Type exports
export type RailwayService = z.infer<typeof RailwayServiceSchema>
export type RailwayProject = z.infer<typeof RailwayProjectSchema>
export type ProjectsResponse = z.infer<typeof ProjectsResponseSchema>
export type RailwayGraphQLResponse = z.infer<
  typeof RailwayGraphQLResponseSchema
>
export type CreateProject = z.infer<typeof CreateProjectSchema>
export type CreateService = z.infer<typeof CreateServiceSchema>
export type ServiceControl = z.infer<typeof ServiceControlSchema>
export type Template = z.infer<typeof TemplateSchema>
export type TemplatesResponse = z.infer<typeof TemplatesResponseSchema>
export type DeployTemplate = z.infer<typeof DeployTemplateSchema>
