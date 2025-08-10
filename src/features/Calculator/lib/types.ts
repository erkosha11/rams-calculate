export const PaymentForm = {
  INSTALLMENT_20: 'INSTALLMENT_20',
  INSTALLMENT_30: 'INSTALLMENT_30',
} as const

export type PaymentForm = (typeof PaymentForm)[keyof typeof PaymentForm]

export const PAYMENT_FORM_LABEL: Record<PaymentForm, string> = {
  [PaymentForm.INSTALLMENT_20]: 'Рассрочка 20%',
  [PaymentForm.INSTALLMENT_30]: 'Рассрочка 30%',
}

export const FORM_INITIAL_PERCENT: Record<PaymentForm, number> = {
  [PaymentForm.INSTALLMENT_20]: 20,
  [PaymentForm.INSTALLMENT_30]: 30,
}

export type PaymentKind = 'Задаток' | 'ПВ' | 'Транш'

export type PaymentRow = {
  id: string
  type: PaymentKind
  dayOfMonth: number
  dateISO: string
  amount: number
}

export type DragRowItem = {
  type: typeof ROW_DND_TYPE
  index: number
  id: string
}
export const ROW_DND_TYPE = 'calculator-row' as const

export type TableBodyRowProps = React.HTMLAttributes<HTMLTableRowElement> & {
  'data-row-key': string
  'data-row-index': number
}

export type LeftPanelDraft = {
  form: PaymentForm
  depositAmount?: number
  initialPaymentAmount?: number
  paymentsCount: number
  initialPaymentDateISO: string
}

export type ValidationIssue = { field: string; message: string }
