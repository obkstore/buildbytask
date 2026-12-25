import { siteTitle } from '../lib/site'

export const dynamic = 'force-static'

export default function manifest() {
  return {
    name: siteTitle,
    short_name: siteTitle,
    description: 'PC builds, hardware guides and laptop specifications.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f3f6f5',
    theme_color: '#f3f6f5',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }]
  }
}
