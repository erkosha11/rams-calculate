import { makeAutoObservable } from 'mobx'
import {
  FORM_INITIAL_PERCENT,
  PaymentForm,
  type LeftPanelDraft,
} from 'features/Calculator'

export class CalculatorLeftStore {
  form: PaymentForm = PaymentForm.INSTALLMENT_30
  depositPercent = 30
  initialPaymentPercent = 30
  paymentsCount = 24

  draft: LeftPanelDraft = {
    form: this.form,
    depositAmount: undefined,
    initialPaymentAmount: undefined,
    paymentsCount: 0,
    initialPaymentDateISO: '',
  }

  constructor() {
    makeAutoObservable(this)
  }

  setDraftForm = (value: PaymentForm) => {
    this.draft.form = value
  }

  setDraftDepositAmount = (amount: number | null) => {
    this.draft.depositAmount = amount ?? undefined
  }

  setDraftInitialPaymentAmount = (amount: number | null) => {
    this.draft.initialPaymentAmount = amount ?? undefined
  }

  setDraftPaymentsCount = (count: number) => {
    this.draft.paymentsCount = count
  }

  setDraftInitialPaymentDateISO = (iso: string) => {
    this.draft.initialPaymentDateISO = iso
  }

  setForm = (value: PaymentForm) => {
    this.form = value
  }
  setDepositPercent = (value: number) => {
    this.depositPercent = value
  }
  setInitialPaymentPercent = (value: number) => {
    this.initialPaymentPercent = value
  }
  setPaymentsCount = (count: number) => {
    this.paymentsCount = count
  }

  applyDraftPresetByForm = (totalCost: number) => {
    const targetPercent = FORM_INITIAL_PERCENT[this.draft.form]
    const targetSum = Math.round((totalCost * targetPercent) / 100)

    const currentDeposit = this.draft.depositAmount ?? 0
    const currentInitial = this.draft.initialPaymentAmount ?? 0
    const currentTotal = currentDeposit + currentInitial

    if (currentTotal === 0) {
      const deposit = Math.round(targetSum * 0.25)
      const initial = targetSum - deposit
      this.draft.depositAmount = deposit
      this.draft.initialPaymentAmount = initial
    }
  }
}

export const calculatorLeftStore = new CalculatorLeftStore()
