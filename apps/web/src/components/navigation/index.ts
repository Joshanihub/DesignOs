// Navigation components for different page types and user states
export { MinimalNavigation } from './MinimalNavigation'
export { AuthenticatedNavigation } from './AuthenticatedNavigation'
export { SettingsNavigation } from './SettingsNavigation'
export { AuthNavigation } from './AuthNavigation'

// Page-specific navigation components (without Home link)
export { BuildSpecNavigation } from './BuildSpecNavigation'
export { AIGeneratorNavigation } from './AIGeneratorNavigation'
export { DashboardNavigation } from './DashboardNavigation'
export { ProjectsNavigation } from './ProjectsNavigation'
export { BillingNavigation } from './BillingNavigation'
export { DocumentationNavigation } from './DocumentationNavigation'
export { SupportNavigation } from './SupportNavigation'

// Legacy navigation - keep for backward compatibility (homepage uses this)
export { Navigation } from '../navigation-legacy'
