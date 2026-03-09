/**
 * Generates PNG icons for the PWA using only Node.js built-ins.
 * Draws a zinc-900 background with a blue-600 rounded rectangle and
 * a white capture-mark glyph.
 */
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

// CRC32 -----------------------------------------------------------------------
const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[i] = c
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii')
  const len = Buffer.allocUnsafe(4)
  len.writeUInt32BE(data.length, 0)
  const crc = Buffer.allocUnsafe(4)
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0)
  return Buffer.concat([len, t, data, crc])
}

// Icon renderer ---------------------------------------------------------------
function renderIcon(size) {
  // Colours
  const BG = [24, 24, 27]       // zinc-900
  const CARD = [39, 39, 42]     // zinc-800
  const BLUE = [37, 99, 235]    // blue-600
  const WHITE = [244, 244, 245] // zinc-100

  const px = new Uint8Array(size * size * 3)

  function setPixel(x, y, rgb) {
    if (x < 0 || x >= size || y < 0 || y >= size) return
    const i = (y * size + x) * 3
    px[i] = rgb[0]; px[i + 1] = rgb[1]; px[i + 2] = rgb[2]
  }

  function dist(x, y, cx, cy) {
    return Math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
  }

  // Fill BG
  px.fill(0)
  for (let i = 0; i < size * size; i++) {
    px[i * 3] = BG[0]; px[i * 3 + 1] = BG[1]; px[i * 3 + 2] = BG[2]
  }

  // Blue circle (72 % of size, centred)
  const cx = size / 2, cy = size / 2
  const r = size * 0.36
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (dist(x + 0.5, y + 0.5, cx, cy) <= r) setPixel(x, y, BLUE)
    }
  }

  // White capture mark: two horizontal lines (like a capture/note icon)
  const lineW = Math.round(r * 0.9)
  const lineH = Math.max(2, Math.round(size * 0.04))
  const gap = Math.round(size * 0.07)
  const x0 = Math.round(cx - lineW / 2)

  for (let row = 0; row < lineH; row++) {
    for (let col = 0; col < lineW; col++) {
      setPixel(x0 + col, Math.round(cy - gap - lineH / 2) + row, WHITE)
      setPixel(x0 + col, Math.round(cy + gap - lineH / 2) + row, WHITE)
    }
  }

  // Shorter third line (bottom accent)
  const shortW = Math.round(lineW * 0.55)
  for (let row = 0; row < lineH; row++) {
    for (let col = 0; col < shortW; col++) {
      setPixel(x0 + col, Math.round(cy + gap * 2.8 - lineH / 2) + row, WHITE)
    }
  }

  return px
}

function buildPng(size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  const ihdr = Buffer.allocUnsafe(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  const pixels = renderIcon(size)
  const rowSize = 1 + size * 3
  const raw = Buffer.allocUnsafe(size * rowSize)
  for (let y = 0; y < size; y++) {
    raw[y * rowSize] = 0 // filter: None
    for (let x = 0; x < size; x++) {
      const src = (y * size + x) * 3
      const dst = y * rowSize + 1 + x * 3
      raw[dst] = pixels[src]; raw[dst + 1] = pixels[src + 1]; raw[dst + 2] = pixels[src + 2]
    }
  }

  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

// Write files -----------------------------------------------------------------
mkdirSync('public', { recursive: true })
writeFileSync('public/pwa-192x192.png', buildPng(192))
writeFileSync('public/pwa-512x512.png', buildPng(512))
writeFileSync('public/apple-touch-icon.png', buildPng(180))
console.log('Icons written to public/')
