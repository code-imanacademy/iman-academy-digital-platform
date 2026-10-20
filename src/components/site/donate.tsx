// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:00Z | Version: 1
// The donation form and the progress bar (F-039, F-040; SCR-027, SCR-028; R-123, R-129, A-069).
// A plain form that posts to /api/donate and works without JavaScript. The amount is typed text,
// parsed on the server into minor units; suggested amounts fill it in. Public recognition is off
// unless the donor ticks it (R-129). No card field exists: the payer pays on the gateway's page.
import { formatMoney, type Currency } from '../../modules/payments/money'

export interface DonateFund {
  id: number | string
  title: string
  currency: Currency
  suggestedAmounts?: { amountMinor: number }[] | null
  minimumMinor?: number | null
  classification?: string | null
  restrictedPurpose?: string | null
}

// The amount as the form shows it, from the integer: no floating point, even for display.
const toText = (minor: number, currency: Currency) =>
  formatMoney({ amountMinor: minor, currency }).replace(` ${currency}`, '')

export function DonateForm({
  funds,
  selected,
  error,
}: {
  funds: DonateFund[]
  selected?: DonateFund | null
  error?: string | null
}) {
  const fund = selected ?? funds[0]
  if (!fund) return <p>No fund is taking donations online at the moment.</p>
  const suggested = (fund.suggestedAmounts ?? []).map((s) => s.amountMinor)
  return (
    <form method="post" action="/api/donate" className="grid max-w-xl gap-5">
      {error && (
        <p role="alert" className="rounded-md border border-destructive px-4 py-3 text-destructive">
          {error}
        </p>
      )}
      {selected ? (
        <input type="hidden" name="fund" value={String(selected.id)} />
      ) : (
        <label className="grid gap-1">
          <span className="font-bold">Give to</span>
          <select
            name="fund"
            defaultValue={String(fund.id)}
            className="min-h-12 rounded-lg border border-border px-3"
          >
            {funds.map((f) => (
              <option key={f.id} value={String(f.id)}>
                {f.title}
                {f.classification === 'restricted' && f.restrictedPurpose
                  ? ` (${f.restrictedPurpose})`
                  : ''}
              </option>
            ))}
          </select>
        </label>
      )}
      <fieldset className="grid gap-2">
        <legend className="font-bold">Amount ({fund.currency})</legend>
        {suggested.length > 0 && (
          <p className="text-small text-muted-foreground">
            Suggested:{' '}
            {suggested
              .map((m) => formatMoney({ amountMinor: m, currency: fund.currency }))
              .join(', ')}
          </p>
        )}
        <input
          name="amount"
          inputMode="decimal"
          required
          maxLength={20}
          defaultValue={suggested[0] ? toText(suggested[0], fund.currency) : ''}
          aria-describedby="amount-help"
          className="min-h-12 rounded-lg border border-border px-4 text-body"
        />
        <span id="amount-help" className="text-small text-muted-foreground">
          {fund.minimumMinor
            ? `At least ${formatMoney({ amountMinor: fund.minimumMinor, currency: fund.currency })}.`
            : 'In numbers, such as 5,000 or 2500.50.'}
        </span>
      </fieldset>
      <label className="grid gap-1">
        <span className="font-bold">Your name</span>
        <input
          name="donorName"
          required
          maxLength={120}
          autoComplete="name"
          className="min-h-12 rounded-lg border border-border px-4"
        />
      </label>
      <label className="grid gap-1">
        <span className="font-bold">Your email, for the receipt</span>
        <input
          name="donorEmail"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          className="min-h-12 rounded-lg border border-border px-4"
        />
      </label>
      <fieldset className="grid gap-2">
        <legend className="font-bold">Thanking you in public</legend>
        <label className="flex items-start gap-2">
          <input type="checkbox" name="recognition" value="on" className="mt-1" />
          <span>
            You may name me as a supporter. Unticked, your gift stays private and your name is never
            shown.
          </span>
        </label>
        <label className="grid gap-1">
          <span className="text-small">Name me as (optional)</span>
          <input
            name="recognitionName"
            maxLength={80}
            className="min-h-12 rounded-lg border border-border px-4"
          />
        </label>
      </fieldset>
      <p className="text-small text-muted-foreground">
        We use your name and email to record your gift and send your receipt. See our{' '}
        <a className="underline" href="/en/legal/privacy">
          privacy policy
        </a>
        . [TO CONFIRM: donation terms and Zakat wording (U-038)]
      </p>
      <button
        type="submit"
        className="justify-self-start rounded-full bg-primary px-6 py-3 text-button font-bold text-primary-foreground hover:bg-surface-dark"
      >
        Continue to payment
      </button>
    </form>
  )
}

/** The target and confirmed progress of a campaign, only where switched on (AC-066, A-069). */
export function FundProgress({
  raisedMinor,
  targetMinor,
  currency,
}: {
  raisedMinor: number
  targetMinor: number
  currency: Currency
}) {
  const percent = Math.min(100, Math.floor((raisedMinor / targetMinor) * 100))
  return (
    <section aria-label="Progress" className="my-6 max-w-xl">
      <p className="font-bold">
        {formatMoney({ amountMinor: raisedMinor, currency })} raised of{' '}
        {formatMoney({ amountMinor: targetMinor, currency })}
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-3 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </section>
  )
}
