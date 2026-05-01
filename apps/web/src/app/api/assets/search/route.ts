import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get('query')
  const provider = searchParams.get('provider') || 'unsplash'

  if (!query) {
    return NextResponse.json({ error: 'Query is required' }, { status: 400 })
  }

  try {
    if (provider === 'unsplash') {
      const accessKey = process.env.UNSPLASH_ACCESS_KEY
      const res = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=30`, {
        headers: { Authorization: `Client-ID ${accessKey}` }
      })

      if (!res.ok) {
        const error = await res.json()
        return NextResponse.json({ error: error.errors?.[0] || 'Unsplash search failed' }, { status: res.status })
      }

      const data = await res.json()
      return NextResponse.json(data)
    }

    if (provider === 'pexels') {
      const apiKey = process.env.PEXELS_API_KEY
      const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=20`, {
        headers: { Authorization: apiKey || '' }
      })

      if (!res.ok) {
        return NextResponse.json({ error: 'Pexels search failed' }, { status: res.status })
      }

      const data = await res.json()
      return NextResponse.json(data)
    }

    return NextResponse.json({ error: 'Invalid provider' }, { status: 400 })
  } catch (error) {
    console.error('Asset search proxy error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
