// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-09-26T18:30Z | Version: 3 (2026-10-20: the donation receipt, F-041)
// Email templates (F-026, D-025, AC-036). Each has a key and a version; the outbox records which
// version rendered a message. They live in code for Milestone 1; staff-editable templates
// (MG-008 notification_template) can replace this list without changing the outbox. Plain text
// only: nothing a person typed is ever rendered as HTML. Titles go into subjects unfiltered: a line
// break there cannot add a header only because nodemailer strips CR and LF from every header value
// (mime-node _encodeHeaderValue, nodemailer 9.1.1). Recheck this before changing the mail library.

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
  'workflow.review-requested': {
    version: 1,
    render: ({ title, link }: { title: string; link: string }) => ({
      subject: `Waiting for your review: ${title}`,
      text: `A draft was submitted for review and you are one of its reviewers.

${title}
${link}

It is also in your work queue on the admin dashboard.${footer}`,
    }),
  } satisfies Template<{ title: string; link: string }>,
  'workflow.returned': {
    version: 1,
    render: ({ title, link, comment }: { title: string; link: string; comment: string }) => ({
      subject: `Returned to you with a comment: ${title}`,
      text: `Your draft was returned by a reviewer.

${title}
${link}

Comment:
${comment}

It is also in your work queue on the admin dashboard.${footer}`,
    }),
  } satisfies Template<{ title: string; link: string; comment: string }>,
  'workflow.review-reminder': {
    version: 1,
    render: ({ title, link, hours }: { title: string; link: string; hours: number }) => ({
      subject: `Still waiting for review: ${title}`,
      text: `This draft has been waiting for review for more than ${hours} hours.

${title}
${link}${footer}`,
    }),
  } satisfies Template<{ title: string; link: string; hours: number }>,
  'workflow.schedule-failed': {
    version: 1,
    render: ({
      title,
      link,
      direction,
      runAt,
      reason,
    }: {
      title: string
      link: string
      direction: 'publish' | 'unpublish'
      runAt: string
      reason: string
    }) => ({
      subject: `Scheduled ${direction} did not happen: ${title}`,
      text: `A scheduled ${direction} set for ${runAt} (UTC) did not happen, so the item is unchanged.

${title}
${link}

Reason: ${reason}

${direction === 'unpublish' ? 'The item is still public. Unpublish it from its workflow panel if it should not be.' : 'Publish it from its workflow panel when it is ready.'} It is also listed in the work queue on the admin dashboard until a publisher dismisses it.${footer}`,
    }),
  } satisfies Template<{
    title: string
    link: string
    direction: 'publish' | 'unpublish'
    runAt: string
    reason: string
  }>,
  // No personal data (D-092): the person handling it reads the enquiry in the admin panel.
  'forms.submission-received': {
    version: 1,
    render: ({ form, site, link }: { form: string; site: string; link: string }) => ({
      subject: `New enquiry: ${form}`,
      text: `A new enquiry was sent through the ${form} form on the ${site} website.

Read it and mark it handled here (sign-in needed):
${link}

It is also in the work queue on the admin dashboard of everyone who handles enquiries.${footer}`,
    }),
  } satisfies Template<{ form: string; site: string; link: string }>,
  // The donor's receipt (F-041, R-136 to R-139, A-069): sent once, after confirmation only, in the
  // name of the fund's legal entity. Its issuer wording is the entity's; until the owner gives it
  // (U-034, U-048) it reads "[TO CONFIRM ...]", and production refuses to send such a receipt (R-134).
  'fundraising.receipt': {
    version: 1,
    render: (d: {
      donor: string
      amount: string
      fund: string
      entity: string
      issuer: string
      number: string
      date: string
    }) => ({
      subject: `Your donation receipt ${d.number} from ${d.entity}`,
      text: `Dear ${d.donor},

Thank you for your donation. This is your receipt.

Receipt number: ${d.number}
Date: ${d.date}
Amount: ${d.amount}
Given to: ${d.fund}
Received by: ${d.entity}

${d.issuer}

Keep this email as your record of the gift.${footer.replace('Iman Academy website', `${d.entity} website`)}`,
    }),
  } satisfies Template<{
    donor: string
    amount: string
    fund: string
    entity: string
    issuer: string
    number: string
    date: string
  }>,
  // The buyer's order confirmation (F-046, F-055): sent once, after the payment is confirmed only.
  'shop.order-confirmed': {
    version: 1,
    render: (d: {
      buyer: string
      reference: string
      total: string
      lines: string
      fulfilment: string
    }) => ({
      subject: `Your Iman Academy shop order ${d.reference}`,
      text: `Dear ${d.buyer},

Thank you. Your payment is confirmed and your order is being prepared.

Order: ${d.reference}
${d.lines}
Total paid: ${d.total}
Receiving it: ${d.fulfilment}

We will tell you when it is ready. Keep this email as your record of the order.${footer}`,
    }),
  } satisfies Template<{
    buyer: string
    reference: string
    total: string
    lines: string
    fulfilment: string
  }>,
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
