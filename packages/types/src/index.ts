export interface User {
  id: string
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
  createdat: Date
  updatedat: Date
}

export interface OrganizationMember {
  id: string
  organizationid: string
  user_id: string
  role: 'OWNER' | 'ADMIN' | 'EDITOR' | 'VIEWER'
  joinedAt: Date
}

export interface Project {
  id: string
  name: string
  slug: string
  description?: string
  thumbnail?: string
  htmlcontent: string
  cssContent?: string
  jsContent?: string
  componenttree: Record<string, any>
  designtokens: Record<string, any>
  framework: 'HTML' | 'REACT' | 'VUE' | 'NEXTJS' | 'ANGULAR'
  ispublished: boolean
  publishedUrl?: string
  publishedAt?: Date
  isPasswordProtected: boolean
  publishPassword?: string
  user_id: string
  organizationId?: string
  createdat: Date
  updatedat: Date
}

export interface ProjectVersion {
  id: string
  projectId: string
  name: string
  description?: string
  htmlcontent: string
  cssContent?: string
  jsContent?: string
  componenttree: Record<string, any>
  designtokens: Record<string, any>
  createdBy: string
  createdat: Date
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
  createdat: Date
}

export interface ShuffleHistory {
  id: string
  projectId: string
  mode: 'LAYOUT' | 'COLOR' | 'TYPOGRAPHY' | 'FULL' | 'SUBTLE'
  resultSnapshot: Record<string, any>
  wasKept: boolean
  createdat: Date
}

export interface Comment {
  id: string
  projectId: string
  elementId?: string
  content: string
  author: string
  isResolved: boolean
  parentId?: string
  createdat: Date
}

export interface AIGeneration {
  id: string
  user_id: string
  projectId?: string
  prompt: string
  model: string
  tokensUsed: number
  generationTime: number
  rating?: number
  createdat: Date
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
