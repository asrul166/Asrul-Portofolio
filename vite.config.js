import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'
import { GITHUB, INSTAGRAM, LINKEDIN } from './src/data/site.js'

// alamat situs untuk meta tag og:image dkk. di index.html.
// Di Vercel terisi otomatis dari domain produksi; bisa ditimpa dengan env SITE_URL.
const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

const siteUrl = () => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
})

// SEO: canonical + data terstruktur (JSON-LD) di <head>, robots.txt dan sitemap.xml di dist/.
// Canonical, JSON-LD dan sitemap hanya dibuat kalau SITE_URL diketahui (build di Vercel / env SITE_URL),
// karena alamat yang salah lebih buruk daripada tidak ada.
const seo = () => ({
  name: 'seo',
  transformIndexHtml() {
    if (!SITE_URL) return []
    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Asrul Said',
      alternateName: ['Asrul', 'Accul'],
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/share.png`,
      jobTitle: 'Programmer',
      description: 'Programmer and web & mobile developer from Bantaeng, South Sulawesi. Informatics Engineering student.',
      homeLocation: { '@type': 'Place', name: 'Bantaeng, Sulawesi Selatan, Indonesia' },
      address: { '@type': 'PostalAddress', addressLocality: 'Bantaeng', addressRegion: 'Sulawesi Selatan', addressCountry: 'ID' },
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Universitas Dipa Makassar' },
        { '@type': 'HighSchool', name: 'SMAN 4 Bantaeng' },
      ],
      knowsAbout: ['Web development', 'Mobile development', 'React', 'Next.js', 'Node.js', 'Flutter', 'ERPNext', 'Frappe', 'n8n'],
      sameAs: [LINKEDIN.url, GITHUB.url, INSTAGRAM.url],
    }
    return [
      { tag: 'link', attrs: { rel: 'canonical', href: `${SITE_URL}/` }, injectTo: 'head' },
      { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(person), injectTo: 'head' },
    ]
  },
  generateBundle() {
    const robots = ['User-agent: *', 'Allow: /', SITE_URL && `Sitemap: ${SITE_URL}/sitemap.xml`].filter(Boolean)
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
    if (!SITE_URL) return
    const today = new Date().toISOString().slice(0, 10)
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`,
    })
  },
})

export default defineConfig({
  plugins: [react(), siteUrl(), seo()],
  server: {
    host: '0.0.0.0',
    port: 4173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
})
