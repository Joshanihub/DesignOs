type ProjectLike = {
  id: string
  metadata?: Record<string, any> | null
  canvasState?: any
  canvas_state?: any
  type?: string
  designType?: string
  projectType?: string
  tool?: string
}

const TOOL_ROUTES: Record<string, (id: string) => string> = {
  'photo-studio': (id) => `/photo-studio/${id}`,
  'photo_studio': (id) => `/photo-studio/${id}`,
  photo: (id) => `/photo-studio/${id}`,
  image: (id) => `/photo-studio/${id}`,
  raster: (id) => `/photo-studio/${id}`,
  'email-template': (id) => `/email-designer?id=${id}`,
  'email_template': (id) => `/email-designer?id=${id}`,
  'email-designer': (id) => `/email-designer?id=${id}`,
  'email_designer': (id) => `/email-designer?id=${id}`,
  'social-media': (id) => `/social-media?id=${id}`,
  'social_media': (id) => `/social-media?id=${id}`,
  'mood-board': (id) => `/mood-board?id=${id}`,
  'mood_board': (id) => `/mood-board?id=${id}`,
  'hero-builder': (id) => `/hero-builder?projectId=${id}`,
  'hero_builder': (id) => `/hero-builder?projectId=${id}`,
  'showcase-studio': (id) => `/showcase-studio?projectId=${id}`,
  'showcase_studio': (id) => `/showcase-studio?projectId=${id}`,
  'multi-screen': (id) => `/multi-screen?projectId=${id}`,
  'multi_screen': (id) => `/multi-screen?projectId=${id}`,
  'animation-studio': (id) => `/animation-studio?id=${id}`,
  animation: (id) => `/animation-studio?id=${id}`,
  'infinite-canvas': (id) => `/infinite-canvas?id=${id}`,
  'infinite_canvas': (id) => `/infinite-canvas?id=${id}`,
  '3d-workspace': (id) => `/3d-workspace?id=${id}`,
  '3d_workspace': (id) => `/3d-workspace?id=${id}`,
  spatial_3d: (id) => `/3d-workspace?id=${id}`,
  'video-studio': (id) => `/animation-studio?id=${id}`,
  video_studio: (id) => `/animation-studio?id=${id}`,
  'video-editor': (id) => `/animation-studio?id=${id}`,
  video_editor: (id) => `/animation-studio?id=${id}`,
  video: (id) => `/animation-studio?id=${id}`,
  motion: (id) => `/animation-studio?id=${id}`,
  default: (id) => `/editor/${id}`,
  web: (id) => `/editor/${id}`,
  website: (id) => `/editor/${id}`,
  'ai-generator': (id) => `/editor/${id}`,
  ai_generator: (id) => `/editor/${id}`,
}

function getProjectToolTypes(project: ProjectLike) {
  const metadata = project.metadata || {}
  const canvasState = project.canvasState || project.canvas_state || {}

  return [
    project.type,
    project.designType,
    project.projectType,
    project.tool,
    metadata.type,
    metadata.projectType,
    metadata.designType,
    metadata.tool,
    metadata.editor,
    metadata.editorType,
    canvasState.type,
    canvasState.tool,
    canvasState.designType,
    canvasState.projectType,
  ].filter((toolType): toolType is string => typeof toolType === 'string')
}

function normalizeToolType(toolType: string) {
  return toolType.trim().toLowerCase().replace(/\s+/g, '-')
}

function isPhotoStudioState(canvasState: any) {
  return (
    canvasState?.version === '1.0' &&
    canvasState?.documentSize &&
    Array.isArray(canvasState?.layers)
  )
}

export function getProjectEditorPath(project: ProjectLike) {
  const toolTypes = getProjectToolTypes(project)

  for (const toolType of toolTypes) {
    const normalizedType = normalizeToolType(toolType)
    const route = TOOL_ROUTES[normalizedType] || TOOL_ROUTES[normalizedType.replace(/-/g, '_')]
    if (route) return route(project.id)
  }

  const canvasState = project.canvasState || project.canvas_state
  if (isPhotoStudioState(canvasState)) {
    return `/photo-studio/${project.id}`
  }

  return `/editor/${project.id}`
}
