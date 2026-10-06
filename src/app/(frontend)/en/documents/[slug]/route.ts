// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-06T14:30Z | Version: 1
// GET /en/documents/<slug> (F-018, R-078, AC-022; SCR-021): the stable public address of a
// document. It serves the current file of the published document of the request's site, and
// nothing else: a draft, an archived document, an unknown address or a file that is not the
// current version answers 404. Older versions stay stored for staff (src/collections/DocumentFiles.ts).
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { mediaDir } from '../../../../../collections/Media'
import { documentsDir, findPublicDocument } from '../../../../../modules/cms/documents'
import { siteForHost } from '../../../../../modules/cms/site'

export const dynamic = 'force-dynamic'

const notFound = () =>
  new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const site = await siteForHost(payload, request.headers.get('host'))
  if (!site) return notFound()
  const found = await findPublicDocument(payload, site.id, slug)
  if (!found?.file.filename) return notFound()
  // The stored name, never a path from the request.
  const dir = documentsDir(mediaDir())
  const file = path.join(dir, path.basename(found.file.filename))
  const body = await readFile(file).catch(() => null)
  if (!body) {
    payload.logger.error({ msg: 'document file missing', document: found.document.id })
    return notFound()
  }
  return new Response(new Uint8Array(body), {
    status: 200,
    headers: {
      'content-type': found.file.mimeType ?? 'application/pdf',
      'content-length': String(body.length),
      // The public name is the document's address, not the uploaded file's name.
      'content-disposition': `inline; filename="${slug}.pdf"`,
      // A new version must reach visitors once it is published (AC-022).
      'cache-control': 'public, max-age=0, must-revalidate',
      'x-content-type-options': 'nosniff',
    },
  })
}
