import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonHomepage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navigation Skeleton */}
      <nav className="navigation">
        <Skeleton className="h-8 w-24" />
        <div className="nav-links">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-4 w-16" />
          ))}
        </div>
        <Skeleton className="h-8 w-32" />
      </nav>

      {/* Hero Section Skeleton */}
      <section className="hero">
        <div className="hero-title-overlay">
          <Skeleton className="h-16 w-64 mx-auto mb-4" />
          <Skeleton className="h-6 w-48 mx-auto" />
        </div>
        <div className="scroll-hint">
          <Skeleton className="h-12 w-0.5 mx-auto mb-2" />
          <Skeleton className="h-3 w-12 mx-auto" />
        </div>
      </section>

      {/* Cinematic Transition Skeleton */}
      <section className="cinematic-transition">
        <div className="ct-text">
          <Skeleton className="h-4 w-20 mb-2" />
          <Skeleton className="h-1 w-16 mb-4" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </section>

      {/* Latest Release Skeleton */}
      <section className="latest-release">
        <div className="release-visual">
          <div className="album-cover">
            <div className="album-cover-text">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-6 w-16" />
            </div>
          </div>
        </div>
        <div className="release-info">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-12 w-48 mb-4" />
          <div className="space-y-2 mb-6">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <div className="release-actions">
            <Skeleton className="h-10 w-32 mr-4" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
      </section>

      {/* Featured Projects Skeleton */}
      <section className="tour-section">
        <div className="section-header">
          <div>
            <Skeleton className="h-4 w-32 mb-2" />
            <Skeleton className="h-8 w-48" />
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="tour-grid">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="tour-date">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <Skeleton className="h-6 w-12 mb-1" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
              <div className="mb-3">
                <Skeleton className="h-5 w-32 mb-1" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      </section>

      {/* Features Skeleton */}
      <section className="features-section">
        <div className="features-header">
          <Skeleton className="h-4 w-40 mb-2" />
          <Skeleton className="h-10 w-56 mb-4" />
          <Skeleton className="h-5 w-80" />
        </div>
        <div className="features-grid">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon-wrapper">
                <Skeleton className="h-12 w-12 rounded-full" />
              </div>
              <div className="feature-content">
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-4 w-full mb-3" />
                <div className="feature-list">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="feature-item">
                      <Skeleton className="h-2 w-2 mr-2" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Design Tools Skeleton */}
      <section className="tools-section">
        <div className="tools-header">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="tools-grid">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="tool-card">
              <div className="tool-icon-wrapper">
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
              <div className="tool-content">
                <Skeleton className="h-5 w-28 mb-2" />
                <Skeleton className="h-4 w-full mb-3" />
                <div className="tool-features">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="feature-item">
                      <Skeleton className="h-2 w-2 mr-2" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-8 w-24 mt-4" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery Skeleton */}
      <section className="gallery-section">
        <div className="gallery-header">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-8 w-40" />
        </div>
        <div className="gallery-grid">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="gallery-item">
              <Skeleton className="h-64 w-full" />
              <div className="gallery-overlay">
                <Skeleton className="h-5 w-24 mb-1" />
                <Skeleton className="h-3 w-20 mb-2" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About Section Skeleton */}
      <section className="about-section">
        <div className="about-header">
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-5 w-80" />
        </div>

        {/* Company Story */}
        <div className="about-story">
          <div className="story-content">
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <div className="space-y-2 mt-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
          <div className="story-visual">
            <div className="story-stats">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="stat-item">
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-3 w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="about-values">
          <Skeleton className="h-6 w-32 mb-6" />
          <div className="values-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="value-card">
                <Skeleton className="h-8 w-8 mb-3" />
                <Skeleton className="h-5 w-28 mb-2" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Team Section */}
        <div className="about-team">
          <Skeleton className="h-6 w-32 mb-6" />
          <div className="team-grid">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="team-member">
                <div className="member-avatar">
                  <Skeleton className="h-20 w-20 rounded-full" />
                </div>
                <Skeleton className="h-5 w-32 mb-1" />
                <Skeleton className="h-4 w-24 mb-3" />
                <Skeleton className="h-4 w-full mb-4" />
                <div className="member-social">
                  <Skeleton className="h-6 w-16 mr-2" />
                  <Skeleton className="h-6 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export function SkeletonHero() {
  return (
    <section className="hero">
      <div className="letterbox-top" />
      <div className="letterbox-bottom" />
      
      <div className="film-frame">
        <div className="scene">
          <div className="scene-wall" />
          <div className="scene-light" />
          <div className="figure-spotlight" />
          <div className="figure-wrap">
            <div className="figure">
              <Skeleton className="h-32 w-24 mx-auto mb-2" />
              <Skeleton className="h-16 w-20 mx-auto" />
            </div>
          </div>
        </div>
      </div>

      <div className="vignette" />
      <div className="dof-ring" />

      <div className="hero-title-overlay">
        <Skeleton className="h-16 w-80 mb-4" />
        <Skeleton className="h-6 w-56" />
      </div>

      <div className="scroll-hint">
        <Skeleton className="h-16 w-0.5 mx-auto mb-2" />
        <Skeleton className="h-3 w-16" />
      </div>
    </section>
  )
}

export function SkeletonNewsletter() {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <Skeleton className="h-6 w-48 mx-auto mb-2" />
        <Skeleton className="h-4 w-64 mx-auto" />
      </div>
      <form className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-24" />
      </form>
    </div>
  )
}

