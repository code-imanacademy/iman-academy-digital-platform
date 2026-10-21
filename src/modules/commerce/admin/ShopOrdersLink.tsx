// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T13:15Z | Version: 1
// The menu link to the shop orders screen (F-048). Every signed-in person sees it; the screen says
// when their roles do not let them read orders.
export function ShopOrdersLink() {
  return (
    <a className="nav__link" href="/admin/shop-orders">
      <span className="nav__link-label">Shop orders</span>
    </a>
  )
}
