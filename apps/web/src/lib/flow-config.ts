/**
 * Server-side Flow Configuration for DesignOS
 * Extracted from flow-system.ts for server-side use
 */

// Flow Types
export type FlowType = 
  | 'auth' 
  | 'onboarding' 
  | 'dashboard' 
  | 'ai-generator' 
  | 'projects' 
  | 'editor' 
  | 'billing' 
  | 'settings'
  | 'public-project'
  | 'ai-chat'

export type UserRole = 'free' | 'pro' | 'enterprise'

export interface FlowConfig {
  requiresAuth: boolean
  requiresOnboarding: boolean
  minRole?: UserRole
  redirectPath?: string
  title?: string
  description?: string
}

// Flow Configuration Map - Server Safe
export const FLOW_CONFIGS: Record<FlowType, FlowConfig> = {
  auth: {
    requiresAuth: false,
    requiresOnboarding: false,
    title: 'Authentication',
    description: 'Sign in or create an account to get started'
  },
  onboarding: {
    requiresAuth: true,
    requiresOnboarding: false,
    title: 'Welcome to DesignOS',
    description: 'Let us help you get set up'
  },
  dashboard: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Dashboard',
    description: 'Manage your design projects'
  },
  'ai-generator': {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'AI Generator',
    description: 'Create designs with AI'
  },
  projects: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Projects',
    description: 'Your design projects'
  },
  editor: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Editor',
    description: 'Edit your design'
  },
  billing: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Billing',
    description: 'Manage your subscription'
  },
  settings: {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'Settings',
    description: 'Account and application settings'
  },
  'public-project': {
    requiresAuth: false,
    requiresOnboarding: false,
    title: 'Project View',
    description: 'View published project'
  },
  'ai-chat': {
    requiresAuth: true,
    requiresOnboarding: true,
    title: 'AI Intelligence Copilot',
    description: 'Chat with your design assistant'
  }
}
