import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  console.log('=== Debug Cookies ===')
  
  // Log all cookies
  const cookies = request.cookies
  console.log('All cookies:', cookies.getAll())
  
  // Log specific auth token cookie
  const authToken = cookies.get('auth-token')
  console.log('Auth token cookie:', authToken)
  
  // Log headers
  const cookieHeader = request.headers.get('cookie')
  console.log('Cookie header:', cookieHeader)
  
  // Log authorization header
  const authHeader = request.headers.get('authorization')
  console.log('Authorization header:', authHeader)
  
  return NextResponse.json({
    cookies: cookies.getAll(),
    authToken: authToken?.value,
    cookieHeader,
    authHeader,
    timestamp: new Date().toISOString()
  })
}
