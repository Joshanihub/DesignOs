import { getServerAuthState } from '@/lib/auth/server-auth'
import { getFeaturedProjects, getGalleryItems, getDesignTools, getFeatures, getCompanyData } from '@/lib/dynamic-data'

/**
 * Server-side data fetching for homepage
 * This prevents hydration mismatches by loading data on the server
 */
export async function getHomepageData() {
  try {
    // Get auth state server-side
    const authState = await getServerAuthState()
    
    // Load static data (these are fast and don't require database)
    const designTools = getDesignTools()
    const features = getFeatures()
    const companyData = getCompanyData()
    
    // Load dynamic data with error handling
    let featuredProjects: any[] = []
    let galleryItems: any[] = []
    
    try {
      featuredProjects = await getFeaturedProjects()
    } catch (error) {
      console.error('Failed to load featured projects:', error)
      featuredProjects = []
    }
    
    try {
      galleryItems = await getGalleryItems()
    } catch (error) {
      console.error('Failed to load gallery items:', error)
      galleryItems = []
    }
    
    return {
      authState,
      featuredProjects,
      galleryItems,
      designTools,
      features,
      companyData,
      loading: false,
      error: null
    }
  } catch (error) {
    console.error('Failed to load homepage data:', error)
    return {
      authState: { isAuthenticated: false },
      featuredProjects: [],
      galleryItems: [],
      designTools: getDesignTools(),
      features: getFeatures(),
      companyData: getCompanyData(),
      loading: false,
      error: error instanceof Error ? error.message : 'Failed to load data'
    }
  }
}

/**
 * Client-side data refresh for real-time updates
 */
export async function refreshHomepageData() {
  try {
    const [projects, gallery] = await Promise.all([
      getFeaturedProjects(),
      getGalleryItems()
    ])
    
    return {
      featuredProjects: projects,
      galleryItems: gallery
    }
  } catch (error) {
    console.error('Failed to refresh homepage data:', error)
    return {
      featuredProjects: [],
      galleryItems: []
    }
  }
}
