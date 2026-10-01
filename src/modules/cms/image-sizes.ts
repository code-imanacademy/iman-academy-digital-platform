// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-01T10:10Z | Version: 1
// The smaller copies the media library makes of every image (F-020, D-086, D-087, R-080): WebP at
// four widths, never larger than the original. Payload makes them on upload from IMAGE_SIZES; the
// same list lets `pnpm media:sizes` make them for images stored before sizes existed. Each copy is
// served by the same access-checked file route as its original (Payload's checkFileAccess matches
// size file names too), so a copy is never more public than its image (D-047).
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

import type { ImageSize } from 'payload'
import sharp from 'sharp'

/** Name and width of each copy, smallest first. The pages choose among them by srcset. */
export const IMAGE_SIZES = [
  { name: 'thumbnail', width: 400 },
  { name: 'card', width: 800 },
  { name: 'medium', width: 1200 },
  { name: 'large', width: 1920 },
] as const

export type SizeName = (typeof IMAGE_SIZES)[number]['name']

const WEBP = { format: 'webp' as const, options: { quality: 80 } }

/** The same list as Payload's upload configuration. */
export const payloadImageSizes: ImageSize[] = IMAGE_SIZES.map(({ name, width }) => ({
  name,
  width,
  // Left unset on purpose: Payload then omits a size wider than the original (true would store a
  // full-size copy under every larger name).
  formatOptions: WEBP,
}))

export interface SizeData {
  filename: string | null
  width: number | null
  height: number | null
  mimeType: string | null
  filesize: number | null
}

/**
 * Makes the copies of one stored original in its folder, named as Payload names them
 * (`<name>-<width>x<height>.webp`), and returns the `sizes` value to store. A size wider than the
 * original is left empty, as Payload does. An existing file is not rewritten.
 */
export async function makeSizes(
  dir: string,
  filename: string,
): Promise<Record<SizeName, SizeData>> {
  // A stored name is a bare file name (Payload sanitises it); anything else is refused here too.
  if (path.basename(filename) !== filename || filename.includes('..'))
    throw new Error('Not a media file name.')
  const source = path.join(dir, filename)
  const meta = await sharp(source).metadata()
  const base = filename.replace(/\.[^.]+$/, '')
  const empty: SizeData = {
    filename: null,
    width: null,
    height: null,
    mimeType: null,
    filesize: null,
  }
  const out = {} as Record<SizeName, SizeData>
  for (const { name, width } of IMAGE_SIZES) {
    if (!meta.width || meta.width < width) {
      out[name] = empty
      continue
    }
    const pipeline = sharp(source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp(WEBP.options)
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true })
    const file = `${base}-${info.width}x${info.height}.webp`
    await writeFile(path.join(dir, file), data, { flag: 'wx' }).catch(
      (error: { code?: string }) => {
        if (error.code !== 'EEXIST') throw error
      },
    )
    out[name] = {
      filename: file,
      width: info.width,
      height: info.height,
      mimeType: 'image/webp',
      filesize: data.length,
    }
  }
  return out
}
