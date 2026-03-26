/**
 * Clear any hardcoded redirects or stored project data
 * This ensures users get the proper flow experience
 */

export const clearHardcodedRedirects = () => {
  // Clear any stored project redirects
  localStorage.removeItem('designos_last_project')
  localStorage.removeItem('designos_redirect_to_project')
  localStorage.removeItem('designos_hardcoded_redirect')
  
  // Clear session storage
  sessionStorage.removeItem('designos_project_redirect')
  sessionStorage.removeItem('designos_editor_redirect')
  
  // Clear any cookies that might cause redirects
  document.cookie.split(';').forEach(cookie => {
    const eqPos = cookie.indexOf('=')
    const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie
    if (name.includes('redirect') || name.includes('project')) {
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`
    }
  })
}

export const setProperFlowRedirect = (destination: string) => {
  // Only allow proper flow destinations
  const allowedDestinations = ['/ai-generator', '/onboarding', '/sign-in', '/sign-up', '/dashboard']
  
  if (allowedDestinations.includes(destination)) {
    sessionStorage.setItem('designos_proper_flow', destination)
  }
}

export const getProperFlowRedirect = (): string | null => {
  return sessionStorage.getItem('designos_proper_flow')
}

export const clearProperFlowRedirect = () => {
  sessionStorage.removeItem('designos_proper_flow')
}
