export function siteOrigin(value) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS origin without a path, query, fragment or credentials.')
  }
  return url.origin
}

const configuredOrigin = process.env.SITE_URL?.trim() || process.env.CF_PAGES_URL?.trim()
export const origin = siteOrigin(configuredOrigin || 'https://buildbytask.test')
export const contactEmail = 'buildbytask@gmail.com'
export const tag = (process.env.AMAZON_ASSOCIATES_TAG || '').trim()
export const webAnalyticsToken = (process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN || '').trim()
export const siteTitle = 'Build by Task'
export function metadata(pageTitle, description, path, image = '/images/generated/hero-bench.webp', type = 'website') {
  const title = path === '/' ? siteTitle+' | '+pageTitle : pageTitle.includes(siteTitle) ? pageTitle : pageTitle+' | '+siteTitle
  return {
    title, description,
    metadataBase: new URL(origin), alternates: { canonical: origin + path },
    openGraph: {
      title, description, type, siteName: siteTitle,
      url: origin + path, images: [origin + image]
    },
    twitter: { card: 'summary_large_image', title, description, images: [origin + image] }
  }
}
