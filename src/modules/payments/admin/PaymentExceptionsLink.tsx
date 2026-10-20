// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T12:15Z | Version: 1
// The menu link to the payment exceptions screen (F-086). Every signed-in person sees it; the
// screen itself says when their roles do not let them read payments.
export function PaymentExceptionsLink() {
  return (
    <a className="nav__link" href="/admin/payment-exceptions">
      <span className="nav__link-label">Payment exceptions</span>
    </a>
  )
}
