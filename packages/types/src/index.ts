export interface User {
  id: string
  clerkId: string
  email: string
  name: string
  avatar?: string
  plan: 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE'
  aiGenerationsUsed: number
  aiGenerationsLimit: number
  stripeCustomerId?: string
  styleProfile?: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface Organization {
  id: string
  name: string
  slug: string
  plan: 'FREE' | 'PRO' | 'TEAM' | 'ENTERPRISE'
  ownerId: string
  stripeSubscriptionId?: string
  seats: number
  brandKit?: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface OrganizationMember {
  id: string
  organizationId: string
  userId: string
  role: 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER'
  joinedAt: Date
}

export interface Project {
  id: string
  name: string
  slug: string
  description?: string
  thumbnail?: string
  htmlContent: string
  cssContent?: string
  jsContent?: string
  componentTree: Record<string, any>
  designTokens: Record<string, any>
  framework: 'HTML' | 'REACT' | 'VUE' | 'NEXTJS' | 'ANGULAR'
  isPublished: boolean
  publishedUrl?: string
  publishedAt?: Date
  isPasswordProtected: boolean
  publishPassword?: string
  userId: string
  organizationId?: string
  createdAt: Date
  updatedAt: Date
}

export interface ProjectVersion {
  id: string
  projectId: string
  name: string
  description?: string
  htmlContent: string
  cssContent?: string
  jsContent?: string
  componentTree: Record<string, any>
  designTokens: Record<string, any>
  createdBy: string
  createdAt: Date
}

export interface Component {
  id: string
  name: string
  category: string
  description?: string
  thumbnail?: string
  htmlCode: string
  cssCode?: string
  jsCode?: string
  reactCode?: string
  tags: string[]
  isPremium: boolean
  usageCount: number
  createdAt: Date
}

export interface ShuffleHistory {
  id: string
  projectId: string
  mode: 'LAYOUT' | 'COLOR' | 'TYPOGRAPHY' | 'FULL' | 'SUBTLE'
  resultSnapshot: Record<string, any>
  wasKept: boolean
  createdAt: Date
}

export interface Comment {
  id: string
  projectId: string
  elementId?: string
  content: string
  author: string
  isResolved: boolean
  parentId?: string
  createdAt: Date
}

export interface AIGeneration {
  id: string
  userId: string
  projectId?: string
  prompt: string
  model: string
  tokensUsed: number
  generationTime: number
  rating?: number
  createdAt: Date
}

export interface ProjectAnalytics {
  id: string
  projectId: string
  viewCount: number
  deviceBreakdown: Record<string, number>
  geographicData: Record<string, number>
  clickHeatmap: Record<string, number>
  conversionTracking: Record<string, number>
  timeOnPage: number
  lastUpdated: Date
}
