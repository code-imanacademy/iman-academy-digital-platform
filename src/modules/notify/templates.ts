// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 1
// Email templates (F-026, D-025, AC-036). Each has a key and a version; the outbox records which
// version rendered a message. They live in code for Milestone 1; staff-editable templates
// (MG-008 notification_template) can replace this list without changing the outbox. Plain text
// only: nothing a person typed is ever rendered as HTML.

export interface RenderedEmail {
  subject: string
  text: string
}

interface Template<D> {
  version: number
  render: (data: D) => RenderedEmail
}

const footer =
  '\n\nThis message was sent by the Iman Academy website. Replies to this address are not read.'

export const TEMPLATES = {
  'identity.set-password': {
    version: 1,
    render: ({ link }: { link: string }) => ({
      subject: 'Set your Iman Academy staff password',
      text: `An administrator created or reset your Iman Academy staff account.\n\nSet your password with this link. It works once and expires in one hour:\n${link}\n\nIf you did not expect this, tell a system administrator.${footer}`,
    }),
  } satisfies Template<{ link: string }>,
} as const

export type TemplateKey = keyof typeof TEMPLATES
export type TemplateData<K extends TemplateKey> = Parameters<(typeof TEMPLATES)[K]['render']>[0]

export function renderTemplate<K extends TemplateKey>(
  key: K,
  data: TemplateData<K>,
): RenderedEmail & { version: number } {
  const template = TEMPLATES[key] as Template<TemplateData<K>>
  return { ...template.render(data), version: template.version }
}
