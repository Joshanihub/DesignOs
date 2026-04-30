import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark text-text">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gold mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
        <p className="text-text-muted mb-8">Sorry, we couldn't find the page you're looking for.</p>
        <Link 
          href="/" 
          className="inline-flex items-center px-6 py-3 bg-gold hover:bg-gold-light text-dark font-medium rounded-lg transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  )
}

