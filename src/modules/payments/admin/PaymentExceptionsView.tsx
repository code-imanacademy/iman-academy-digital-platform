// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:10Z | Version: 1
// The payment exceptions screen at /admin/payment-exceptions (F-086, R-304, AC-185): every payment
// that needs a person, with its reasons, read with the person's own access (payments.read). Those
// who hold payments.manage record what was done, which takes the payment off the view; the payment
// itself is never marked paid here. No personal data: payments hold none.
import { DefaultTemplate } from '@payloadcms/next/templates'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import { can } from '../../access/policy'
import { paymentExceptions } from '../exceptions'
import { ResolveException } from './ResolveException'

export async function PaymentExceptionsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Fpayment-exceptions')
  const user = await req.payload.findByID({
    collection: 'users',
    id: req.user.id,
    depth: 1,
    overrideAccess: true,
  })
  const person = { ...user, collection: 'users' as const }
  const mayRead = can(person as never, 'payments.read')
  const mayManage = can(person as never, 'payments.manage')
  const view = mayRead ? await paymentExceptions(req.payload, person) : null
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <div className="gutter--left gutter--right" style={{ paddingBlock: 24 }}>
        <h1 style={{ marginTop: 0 }}>Payment exceptions</h1>
        {!view ? (
          <p>Your roles do not let you read payments.</p>
        ) : (
          <>
            <p style={{ maxWidth: 760 }}>
              Payments that need a person: a mismatch between what the provider said and what was
              due, a rejected webhook, or still pending after {view.pendingAlertHours} hours. None
              of them is counted as paid. Record what you did, such as a refund at the provider or a
              call to the donor; the payment then leaves this list, and its history keeps your note.
            </p>
            {view.unknownRejected > 0 && (
              <p>
                <strong>{view.unknownRejected}</strong> rejected webhooks in the last 7 days named
                no known payment (see Payment events).
              </p>
            )}
            <p>
              <strong>
                {view.rows.length} of {view.total}
              </strong>{' '}
              payments that need a person
              {view.total > view.rows.length
                ? ', newest first: record actions to see the rest.'
                : '.'}
            </p>
            {view.rows.length === 0 ? (
              <p>No payment needs a person.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Reference', 'For', 'Amount', 'Status', 'Started', 'Why', ''].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: 'left',
                          padding: 8,
                          borderBottom: '1px solid var(--theme-elevation-150)',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {view.rows.map((r) => (
                    <tr key={String(r.id)} style={{ verticalAlign: 'top' }}>
                      <td style={{ padding: 8 }}>
                        <a href={`/admin/collections/payments/${r.id}`}>{r.reference}</a>
                      </td>
                      <td style={{ padding: 8 }}>{r.purpose}</td>
                      <td style={{ padding: 8 }}>{r.amount}</td>
                      <td style={{ padding: 8 }}>{r.status}</td>
                      <td style={{ padding: 8 }}>{r.createdAt.slice(0, 16).replace('T', ' ')}</td>
                      <td style={{ padding: 8 }}>
                        <ul style={{ margin: 0, paddingLeft: 16 }}>
                          {r.reasons.map((why, i) => (
                            <li key={i}>{why}</li>
                          ))}
                        </ul>
                      </td>
                      <td style={{ padding: 8, minWidth: 260 }}>
                        {mayManage ? (
                          <ResolveException id={String(r.id)} />
                        ) : (
                          <span>Needs payments.manage to record an action.</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </DefaultTemplate>
  )
}
