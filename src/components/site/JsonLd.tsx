// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-03T11:30Z | Version: 1
// Structured data for search engines (F-030, R-090): one script element per schema.org object,
// escaped so nothing in the content can end the element early.
import { jsonLdText } from '../../modules/cms/seo'

export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data]
  return (
    <>
      {items.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdText(item) }}
        />
      ))}
    </>
  )
}
