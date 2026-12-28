import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const publicDir = path.join(root, 'public')

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#18231a"/>
  <rect x="64" y="64" width="192" height="192" rx="18" fill="#6f8f54" opacity="0.34"/>
  <rect x="256" y="256" width="192" height="192" rx="18" fill="#6f8f54" opacity="0.34"/>
  <g transform="translate(0, 8)" fill="#f5f1e6" stroke="#111512" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <rect x="150" y="382" width="212" height="44" rx="10"/>
    <path d="M174 344h164l-14 38H188z"/>
    <path d="M188 344c0-52 16-86 36-112l-26-20c-12-10-8-32 4-48 16-22 36-42 52-68l6-16 14 14c8-10 18-20 28-20 6 16 4 28-2 38 34 16 58 52 58 106 0 46-16 86-34 126H188z"/>
  </g>
  <circle cx="268" cy="182" r="11" fill="#18231a"/>
</svg>`

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#18231a"/>
  <rect x="96" y="96" width="160" height="160" rx="14" fill="#6f8f54" opacity="0.34"/>
  <rect x="256" y="256" width="160" height="160" rx="14" fill="#6f8f54" opacity="0.34"/>
  <g transform="translate(256,256) scale(0.78) translate(-256,-250)" fill="#f5f1e6" stroke="#111512" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <rect x="150" y="382" width="212" height="44" rx="10"/>
    <path d="M174 344h164l-14 38H188z"/>
    <path d="M188 344c0-52 16-86 36-112l-26-20c-12-10-8-32 4-48 16-22 36-42 52-68l6-16 14 14c8-10 18-20 28-20 6 16 4 28-2 38 34 16 58 52 58 106 0 46-16 86-34 126H188z"/>
  </g>
  <circle cx="265" cy="197" r="9" fill="#18231a"/>
</svg>`

await fs.mkdir(publicDir, { recursive: true })

await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(path.join(publicDir, 'pwa-192.png'))
await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-512.png'))
await sharp(Buffer.from(iconSvg)).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'))
await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(path.join(publicDir, 'maskable-512.png'))

console.log('Generated PWA icons in public/')
