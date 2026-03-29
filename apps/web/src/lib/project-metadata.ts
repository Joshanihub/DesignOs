export type ProjectMetadata = {
  isStarred?: boolean
  isArchived?: boolean
  folderId?: string | null
  folder?: string | null
  sortOrder?: number
  tags?: string[]
  [key: string]: unknown
}

function asProjectMetadata(value: unknown): ProjectMetadata {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {}
  }

  return value as ProjectMetadata
}

export function mergeProjectMetadataObject(
  currentMetadata: unknown,
  updates?: Record<string, unknown>
) {
  return {
    ...asProjectMetadata(currentMetadata),
    ...(updates ?? {}),
  }
}

export function getProjectUiState(metadata: unknown) {
  const projectMetadata = asProjectMetadata(metadata)

  return {
    isStarred: Boolean(projectMetadata.isStarred),
    isArchived: Boolean(projectMetadata.isArchived),
    folderId: typeof projectMetadata.folderId === 'string' ? projectMetadata.folderId : undefined,
    folder: typeof projectMetadata.folder === 'string' ? projectMetadata.folder : undefined,
    sortOrder:
      typeof projectMetadata.sortOrder === 'number' && Number.isFinite(projectMetadata.sortOrder)
        ? projectMetadata.sortOrder
        : 0,
    tags: Array.isArray(projectMetadata.tags)
      ? projectMetadata.tags.filter((tag): tag is string => typeof tag === 'string')
      : [],
  }
}

export function mergeProjectMetadata(
  currentMetadata: unknown,
  updates: Partial<{
    isStarred: boolean
    isArchived: boolean
    folderId: string | null
    folder: string | null
    sortOrder: number
    tags: string[]
  }>
) {
  const metadata = asProjectMetadata(currentMetadata)

  const nextMetadata: ProjectMetadata = {
    ...metadata,
  }

  if (updates.isStarred !== undefined) {
    nextMetadata.isStarred = updates.isStarred
  }

  if (updates.isArchived !== undefined) {
    nextMetadata.isArchived = updates.isArchived
  }

  if (updates.folderId !== undefined) {
    nextMetadata.folderId = updates.folderId
  }

  if (updates.folder !== undefined) {
    nextMetadata.folder = updates.folder
  }

  if (updates.sortOrder !== undefined) {
    nextMetadata.sortOrder = updates.sortOrder
  }

  if (updates.tags !== undefined) {
    nextMetadata.tags = updates.tags
  }

  return nextMetadata
}

export function normalizeProjectForClient<T extends {
  metadata?: unknown
  updatedAt?: Date
  createdAt?: Date
}>(project: T) {
  const uiState = getProjectUiState(project.metadata)

  return {
    ...project,
    ...uiState,
    lastModified: project.updatedAt instanceof Date ? project.updatedAt.toISOString() : undefined,
    createdAt: project.createdAt instanceof Date ? project.createdAt.toISOString() : undefined,
  }
}
