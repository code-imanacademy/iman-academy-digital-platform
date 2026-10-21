// Author: M Azim Abdul Majeed | Assisted-by: Claude Code | Created: 2026-10-20T11:35Z | Version: 1
// Who handles each payment purpose (D-098): the one place the payment service learns what to do
// when a donation, and later an order (F-046), is paid. A static import, so every module runtime of
// the production server has it, never a start-up registration (debugging of 2026-10-20).
import type { PaymentPurpose } from '../../collections/Payments'
import { orderPayments } from '../commerce/orders'
import { donationPayments } from '../fundraising/receipts'
import type { PurposeHandler } from './subject'

export const purposeHandlers: Partial<Record<PaymentPurpose, PurposeHandler>> = {
  donation: donationPayments,
  order: orderPayments,
}
