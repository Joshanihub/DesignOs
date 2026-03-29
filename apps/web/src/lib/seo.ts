import { Metadata } from 'next'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string[]
  ogImage?: string
  ogType?: 'website' | 'article'
  canonical?: string
  noIndex?: boolean
  structuredData?: Record<string, any>
}

export function generateMetadata({
  title,
  description,
  keywords = [],
  ogImage,
  ogType = 'website',
  canonical,
  noIndex = false,
  structuredData,
}: SEOProps): Metadata {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://designos.app'
  const defaultTitle = 'DesignOS - AI-Powered Design Platform'
  const defaultDescription = 'Create stunning designs with AI. Generate, edit, and export professional websites and applications in minutes.'
  const defaultImage = `${baseUrl}/images/og-default.png`

  const pageTitle = title ? `${title} | DesignOS` : defaultTitle
  const pageDescription = description || defaultDescription
  const pageImage = ogImage ? `${baseUrl}${ogImage}` : defaultImage
  const pageCanonical = canonical || `${baseUrl}`

  const metadata: Metadata = {
    title: pageTitle,
    description: pageDescription,
    keywords: keywords.join(', '),
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: pageCanonical,
    },
    openGraph: {
      type: ogType,
      locale: 'en_US',
      url: pageCanonical,
      title: pageTitle,
      description: pageDescription,
      siteName: 'DesignOS',
      images: [
        {
          url: pageImage,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [pageImage],
      creator: '@designos',
      site: '@designos',
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      yahoo: process.env.YAHOO_VERIFICATION,
    },
  }

  // Add structured data if provided
  if (structuredData) {
    return {
      ...metadata,
      other: {
        ...metadata.other,
        'application/ld+json': JSON.stringify(structuredData),
      } as any
    }
  }

  return metadata
}

// Common structured data generators
export function generateOrganizationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'DesignOS',
    url: process.env.NEXT_PUBLIC_APP_URL,
    logo: `${process.env.NEXT_PUBLIC_APP_URL}/images/logo.png`,
    description: 'AI-powered design platform for creating stunning websites and applications',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'support@designos.app',
    },
    sameAs: [
      'https://twitter.com/designos',
      'https://github.com/designos',
      'https://linkedin.com/company/designos',
    ],
  }
}

export function generateWebPageStructuredData(title: string, description: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: `${process.env.NEXT_PUBLIC_APP_URL}${url}`,
    inLanguage: 'en-US',
    isPartOf: {
      '@type': 'WebSite',
      name: 'DesignOS',
      url: process.env.NEXT_PUBLIC_APP_URL,
    },
  }
}

export function generateArticleStructuredData(
  title: string,
  description: string,
  url: string,
  datePublished: string,
  dateModified?: string,
  author?: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    image: `${process.env.NEXT_PUBLIC_APP_URL}/images/blog/${url.split('/').pop()}.png`,
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      '@type': 'Person',
      name: author || 'DesignOS Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'DesignOS',
      logo: {
        '@type': 'ImageObject',
        url: `${process.env.NEXT_PUBLIC_APP_URL}/images/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${process.env.NEXT_PUBLIC_APP_URL}${url}`,
    },
  }
}

export function generateProductStructuredData(
  name: string,
  description: string,
  price: string,
  currency: string = 'USD'
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    brand: {
      '@type': 'Brand',
      name: 'DesignOS',
    },
    offers: {
      '@type': 'Offer',
      price,
      priceCurrency: currency,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'DesignOS',
      },
    },
  }
}

export function generateBreadcrumbStructuredData(breadcrumbs: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${process.env.NEXT_PUBLIC_APP_URL}${crumb.url}`,
    })),
  }
}

export function generateFAQStructuredData(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function generateReviewStructuredData(
  itemName: string,
  reviews: Array<{ author: string; rating: number; comment: string; date: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: itemName,
    review: reviews.map(review => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating.toString(),
        bestRating: '5',
      },
      reviewBody: review.comment,
      datePublished: review.date,
    })),
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1),
      reviewCount: reviews.length.toString(),
      bestRating: '5',
      worstRating: '1',
    },
  }
}
