'use client'

import { useState } from 'react'
import {
  Table,
  Text,
  Box,
  Badge,
  ActionIcon,
  Button,
  Group,
} from '@mantine/core'
import {
  IconChevronUp,
  IconChevronDown,
  IconTrash,
  IconPlayerStop,
  IconCopy,
} from '@tabler/icons-react'
import { notifications } from '@mantine/notifications'

interface ServiceWithProject {
  id: string
  name: string
  projectId: string
  projectName: string
  deploymentStatus?: string
  latestDeploymentId?: string
}

interface DataTableProps {
  data: ServiceWithProject[]
  onServiceUpdated?: () => void
}

async function controlService(
  params:
    | { action: 'cancel'; deploymentId: string }
    | { action: 'delete'; serviceId: string; environmentId?: string }
) {
  try {
    const response = await fetch('/api/services/control', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Operation failed')
    }

    notifications.show({
      title: 'Success',
      message:
        params.action === 'cancel'
          ? 'Deployment cancelled'
          : 'Service deletion initiated',
      color: 'green',
    })

    return data
  } catch (error) {
    notifications.show({
      title: 'Error',
      message: error instanceof Error ? error.message : 'Operation failed',
      color: 'red',
    })
    throw error
  }
}

type SortField = 'projectName' | 'name' | 'deploymentStatus' | null
type SortDirection = 'asc' | 'desc'

export function RailwayDataTable({ data, onServiceUpdated }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')
  const [removingMap, setRemovingMap] = useState<Record<string, boolean>>({})

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const sortedData = [...data].sort((a, b) => {
    if (!sortField) return 0

    const aValue = (a[sortField] || '').toLowerCase()
    const bValue = (b[sortField] || '').toLowerCase()

    if (sortDirection === 'asc') {
      return aValue.localeCompare(bValue)
    } else {
      return bValue.localeCompare(aValue)
    }
  })

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <IconChevronUp className="w-4 h-4 text-gray-400" />
    }
    return sortDirection === 'asc' ? (
      <IconChevronUp className="w-4 h-4 text-white" />
    ) : (
      <IconChevronDown className="w-4 h-4 text-white" />
    )
  }

  const rows = sortedData.map(item => {
    const effectiveStatus = removingMap[item.id]
      ? 'REMOVING'
      : item.deploymentStatus

    return (
      <Table.Tr key={item.id} className="hover:bg-blue-50 transition-colors">
        <Table.Td>
          <Box className="flex items-center">
            <Box className="w-3 h-3 bg-blue-500 rounded-full mr-3 flex-shrink-0"></Box>
            <Text fw={600} size="sm">
              {item.projectName}
            </Text>
          </Box>
        </Table.Td>
        <Table.Td>
          <Box className="flex items-center">
            <Box className="w-3 h-3 bg-green-500 rounded-full mr-3 flex-shrink-0"></Box>
            <Text fw={500} size="sm">
              {item.name}
            </Text>
          </Box>
        </Table.Td>
        <Table.Td>
          <Group gap={6} wrap="nowrap">
            <Badge
              variant="light"
              color="blue"
              size="sm"
              title={item.projectId}
            >
              <Text size="xs" ff="monospace">
                {item.projectId.slice(0, 6)}…
              </Text>
            </Badge>
            <ActionIcon
              size="sm"
              variant="subtle"
              aria-label="Copy project ID"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(item.projectId)
                  notifications.show({
                    message: 'Project ID copied',
                    color: 'green',
                  })
                } catch {
                  notifications.show({
                    message: 'Failed to copy',
                    color: 'red',
                  })
                }
              }}
            >
              <IconCopy size={14} />
            </ActionIcon>
          </Group>
        </Table.Td>
        <Table.Td>
          <Group gap={6} wrap="nowrap">
            <Badge variant="light" color="green" size="sm" title={item.id}>
              <Text size="xs" ff="monospace">
                {item.id.slice(0, 6)}…
              </Text>
            </Badge>
            <ActionIcon
              size="sm"
              variant="subtle"
              aria-label="Copy service ID"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(item.id)
                  notifications.show({
                    message: 'Service ID copied',
                    color: 'green',
                  })
                } catch {
                  notifications.show({
                    message: 'Failed to copy',
                    color: 'red',
                  })
                }
              }}
            >
              <IconCopy size={14} />
            </ActionIcon>
          </Group>
        </Table.Td>
        <Table.Td>
          <div
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              effectiveStatus === 'SUCCESS'
                ? 'bg-green-500 text-white'
                : effectiveStatus === 'FAILED' || effectiveStatus === 'CRASHED'
                  ? 'bg-red-500 text-white'
                  : effectiveStatus === 'DEPLOYING' ||
                      effectiveStatus === 'BUILDING' ||
                      effectiveStatus === 'INITIALIZING'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-gray-500 text-white'
            }`}
          >
            {effectiveStatus || 'No deployments'}
          </div>
        </Table.Td>

        <Table.Td>
          <Group gap="xs">
            {effectiveStatus === 'DEPLOYING' && item.latestDeploymentId && (
              <Button
                variant="filled"
                color="yellow"
                size="xs"
                className="cursor-pointer hover:shadow-sm"
                onClick={async () => {
                  try {
                    await controlService({
                      action: 'cancel',
                      deploymentId: item.latestDeploymentId!,
                    })
                    onServiceUpdated?.()
                  } catch (error) {
                    console.error('Failed to cancel deployment:', error)
                  }
                }}
              >
                <span className="inline-flex items-center gap-1">
                  <IconPlayerStop size={14} />
                  <span>Cancel Deployment</span>
                </span>
              </Button>
            )}
            {!removingMap[item.id] && (
              <Button
                variant="filled"
                color="red"
                size="xs"
                className="cursor-pointer hover:shadow-sm"
                onClick={async () => {
                  try {
                    const confirmed = window.confirm(
                      `Delete service "${item.name}"? This cannot be undone.`
                    )
                    if (!confirmed) {
                      return
                    }
                    // Optimistic UI: mark as removing after confirm
                    setRemovingMap(prev => ({ ...prev, [item.id]: true }))
                    await controlService({
                      action: 'delete',
                      serviceId: item.id,
                    })
                    onServiceUpdated?.()
                  } catch (error) {
                    console.error('Failed to delete service:', error)
                    // Revert optimistic state
                    setRemovingMap(prev => ({ ...prev, [item.id]: false }))
                  }
                }}
              >
                <span className="inline-flex items-center gap-1">
                  <IconTrash size={14} />
                  <span>Delete</span>
                </span>
              </Button>
            )}
            {removingMap[item.id] && (
              <Text size="xs" c="dimmed">
                Removing...
              </Text>
            )}
          </Group>
        </Table.Td>
      </Table.Tr>
    )
  })

  return (
    <Box className="w-full flex justify-center">
      <div className="w-full max-w-6xl">
        <Table
          withTableBorder
          withColumnBorders
          striped
          highlightOnHover
          className="rounded-lg overflow-hidden shadow-lg w-full"
        >
          <Table.Thead className="bg-gradient-to-r from-blue-600 to-purple-600">
            <Table.Tr>
              <Table.Th className="text-white font-bold text-sm uppercase tracking-wider px-6 py-4">
                <Box className="flex items-center justify-between">
                  <span>Project</span>
                  <ActionIcon
                    variant="subtle"
                    color="white"
                    onClick={() => handleSort('projectName')}
                    className="hover:bg-white/20"
                  >
                    {getSortIcon('projectName')}
                  </ActionIcon>
                </Box>
              </Table.Th>
              <Table.Th className="text-white font-bold text-sm uppercase tracking-wider px-6 py-4">
                <Box className="flex items-center justify-between">
                  <span>Service Name</span>
                  <ActionIcon
                    variant="subtle"
                    color="white"
                    onClick={() => handleSort('name')}
                    className="hover:bg-white/20"
                  >
                    {getSortIcon('name')}
                  </ActionIcon>
                </Box>
              </Table.Th>
              <Table.Th className="text-white font-bold text-sm uppercase tracking-wider px-6 py-4">
                Project ID
              </Table.Th>
              <Table.Th className="text-white font-bold text-sm uppercase tracking-wider px-6 py-4">
                Service ID
              </Table.Th>
              <Table.Th className="text-white font-bold text-sm uppercase tracking-wider px-6 py-4">
                <Box className="flex items-center justify-between">
                  <span>Deployment Status</span>
                  <ActionIcon
                    variant="subtle"
                    color="white"
                    onClick={() => handleSort('deploymentStatus')}
                    className="hover:bg-white/20"
                  >
                    {getSortIcon('deploymentStatus')}
                  </ActionIcon>
                </Box>
              </Table.Th>

              <Table.Th className="text-white font-bold text-sm uppercase tracking-wider px-6 py-4">
                Actions
              </Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </div>
    </Box>
  )
}
