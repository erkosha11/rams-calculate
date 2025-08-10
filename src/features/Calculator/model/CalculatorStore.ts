import { makeAutoObservable, reaction } from 'mobx'
import dayjs, { type Dayjs } from 'dayjs'
import {
  calculatorLeftStore,
  calculatorTableStore,
  FORM_INITIAL_PERCENT,
  type PaymentRow,
  type ValidationIssue,
} from 'features/Calculator'
import { uid } from 'shared/utils'

export class CalculatorStore {
  totalCost: number | null = null
  pricePerSquareMeter: number | null = null

  totalCostDraft: number | null = null
  pricePerSquareMeterDraft: number | null = null

  initialPaymentDate: Dayjs = dayjs('2023-11-21')
  defaultInitialPaymentDay = 2
  discountRate = 0.12
  areaSquareMeters: number | null = null
  private syncingPricePair = false

  constructor() {
    makeAutoObservable(this)

    reaction(
      () => calculatorLeftStore.draft.form,
      () => {
        const hasCost = !!(this.totalCost ?? this.totalCostDraft)
        const hasDate = Boolean(calculatorLeftStore.draft.initialPaymentDateISO)
        if (!hasCost || !hasDate) return
        this.rebuildSchedule()
      }
    )
  }

  setTotalCostDraft = (value: number | null) => {
    this.totalCostDraft = value
    const area =
      this.areaSquareMeters ??
      (this.totalCost && this.pricePerSquareMeter
        ? this.totalCost / this.pricePerSquareMeter
        : null)

    if (area && value != null && !this.syncingPricePair) {
      this.syncingPricePair = true
      this.pricePerSquareMeterDraft = Math.max(0, Math.round(value / area))
      this.syncingPricePair = false
    }
  }

  setPricePerSquareMeterDraft = (value: number | null) => {
    this.pricePerSquareMeterDraft = value
    const area =
      this.areaSquareMeters ??
      (this.totalCost && this.pricePerSquareMeter
        ? this.totalCost / this.pricePerSquareMeter
        : null)

    if (area && value != null && !this.syncingPricePair) {
      this.syncingPricePair = true
      this.totalCostDraft = Math.max(0, Math.round(value * area))
      this.syncingPricePair = false
    }
  }

  setInitialPaymentDate = (date: Dayjs | null) => {
    if (date) this.initialPaymentDate = date
  }

  applyFromDraft = () => {
    const d = calculatorLeftStore.draft
    if (!this.totalCostDraft || this.totalCostDraft <= 0) return
    if (!d.initialPaymentDateISO) return

    const parsed = dayjs(d.initialPaymentDateISO, 'YYYY-MM-DD', true)
    if (!parsed.isValid()) return

    this.totalCost = this.totalCostDraft
    if (this.pricePerSquareMeterDraft != null)
      this.pricePerSquareMeter = this.pricePerSquareMeterDraft

    if (
      this.totalCost &&
      this.pricePerSquareMeter &&
      this.pricePerSquareMeter > 0
    ) {
      this.areaSquareMeters = Math.max(
        1,
        Math.round(this.totalCost / this.pricePerSquareMeter)
      )
    }

    if (
      this.areaSquareMeters &&
      this.totalCost &&
      (!this.pricePerSquareMeter || this.pricePerSquareMeter <= 0)
    ) {
      this.pricePerSquareMeter = Math.max(
        0,
        Math.round(this.totalCost / this.areaSquareMeters)
      )
    }
    if (
      this.areaSquareMeters &&
      this.pricePerSquareMeter &&
      (!this.totalCost || this.totalCost <= 0)
    ) {
      this.totalCost = Math.max(
        0,
        Math.round(this.pricePerSquareMeter * this.areaSquareMeters)
      )
    }

    calculatorLeftStore.form = d.form
    calculatorLeftStore.paymentsCount = d.paymentsCount
    this.initialPaymentDate = parsed

    const depositAmount = Math.max(0, d.depositAmount ?? 0)
    const initialPaymentAmount = Math.max(0, d.initialPaymentAmount ?? 0)

    calculatorLeftStore.depositPercent = Math.round(
      (depositAmount / this.totalCost) * 100
    )
    calculatorLeftStore.initialPaymentPercent = Math.round(
      (initialPaymentAmount / this.totalCost) * 100
    )

    this.rebuildSchedule()
  }

  get depositAmount() {
    const total = this.totalCost ?? 0
    return Math.round((total * calculatorLeftStore.depositPercent) / 100)
  }

  get initialPaymentAmount() {
    const total = this.totalCost ?? 0
    return Math.round((total * calculatorLeftStore.initialPaymentPercent) / 100)
  }

  get remainderAfterInitials() {
    const total = this.totalCost ?? 0
    return Math.max(0, total - this.depositAmount - this.initialPaymentAmount)
  }

  get initialsSum() {
    return this.depositAmount + this.initialPaymentAmount
  }
  get initialsPercentSum() {
    return (
      calculatorLeftStore.depositPercent +
      calculatorLeftStore.initialPaymentPercent
    )
  }

  get targetPercentByForm() {
    return FORM_INITIAL_PERCENT[calculatorLeftStore.form] ?? 0
  }
  get targetInitialsSum() {
    const total = this.totalCost ?? 0
    return Math.round((total * this.targetPercentByForm) / 100)
  }

  get validationIssues(): ValidationIssue[] {
    const d = calculatorLeftStore.draft
    const res: ValidationIssue[] = []

    if (!this.totalCostDraft || this.totalCostDraft <= 0)
      res.push({ field: 'totalCostDraft', message: 'Укажите стоимость' })
    if (!d.initialPaymentDateISO)
      res.push({ field: 'initialPaymentDateISO', message: 'Укажите дату ПВ' })

    const dep = d.depositAmount ?? 0
    const ini = d.initialPaymentAmount ?? 0
    if (dep < 0 || ini < 0)
      res.push({
        field: 'initials',
        message: 'Суммы не могут быть отрицательными',
      })
    if (this.totalCostDraft && dep + ini > this.totalCostDraft)
      res.push({
        field: 'initials',
        message: 'ПВ+Задаток не могут превышать стоимость',
      })

    if (d.initialPaymentDateISO) {
      const parsed = dayjs(d.initialPaymentDateISO, 'YYYY-MM-DD', true)
      if (
        parsed.isValid() &&
        parsed.startOf('day').isBefore(dayjs().startOf('day'))
      ) {
        res.push({
          field: 'initialPaymentDateISO',
          message: 'Дата ПВ не может быть в прошлом',
        })
      }
    }

    return res
  }

  rebuildSchedule = () => {
    if (this.totalCost == null) {
      calculatorTableStore.replaceRows([])
      return
    }

    const deposit = Math.round(
      (this.totalCost * calculatorLeftStore.depositPercent) / 100
    )
    const initial = Math.round(
      (this.totalCost * calculatorLeftStore.initialPaymentPercent) / 100
    )
    const paymentsCount = calculatorLeftStore.paymentsCount

    const rows: PaymentRow[] = []
    const initialDay = this.defaultInitialPaymentDay
    const start = this.initialPaymentDate.startOf('month')

    rows.push({
      id: uid(),
      type: 'Задаток',
      dayOfMonth: 1,
      dateISO: start.toISOString(),
      amount: deposit,
    })
    rows.push({
      id: uid(),
      type: 'ПВ',
      dayOfMonth: initialDay,
      dateISO: this.initialPaymentDate.date(initialDay).toISOString(),
      amount: initial,
    })

    const remainder = Math.max(0, (this.totalCost ?? 0) - deposit - initial)
    const even = paymentsCount ? Math.floor(remainder / paymentsCount) : 0
    const tail = paymentsCount ? remainder - even * paymentsCount : 0

    for (let i = 0; i < paymentsCount; i++) {
      const date = this.initialPaymentDate.add(i + 1, 'month').date(initialDay)
      const amount = i === paymentsCount - 1 ? even + tail : even
      rows.push({
        id: uid(),
        type: 'Транш',
        dayOfMonth: initialDay,
        dateISO: date.toISOString(),
        amount,
      })
    }

    calculatorTableStore.replaceRows(rows)
  }

  reflowAfterDrag = () => {
    const rows = calculatorTableStore.rows

    const oldTrancheAmounts = rows
      .filter((r) => r.type === 'Транш')
      .sort((a, b) => dayjs(a.dateISO).valueOf() - dayjs(b.dateISO).valueOf())
      .map((r) => r.amount)

    const indexInitial = rows.findIndex((r) => r.type === 'ПВ')
    const initialRow = rows[indexInitial]
    const initialDay = initialRow?.dayOfMonth ?? this.defaultInitialPaymentDay
    const startMonth = initialRow
      ? dayjs(initialRow.dateISO).startOf('month')
      : this.initialPaymentDate.startOf('month')

    let trancheOffset = 1
    for (const r of rows) {
      if (r.type === 'Задаток') {
        r.dateISO = startMonth.date(1).toISOString()
        r.dayOfMonth = 1
      } else if (r.type === 'ПВ') {
        r.dateISO = startMonth.date(initialDay).toISOString()
        r.dayOfMonth = initialDay
      } else if (r.type === 'Транш') {
        const newDate = startMonth.add(trancheOffset, 'month').date(initialDay)
        r.dateISO = newDate.toISOString()
        r.dayOfMonth = initialDay
        trancheOffset++
      }
    }

    const tranchesNew = rows
      .filter((r) => r.type === 'Транш')
      .sort((a, b) => dayjs(a.dateISO).valueOf() - dayjs(b.dateISO).valueOf())

    tranchesNew.forEach((r, i) => {
      if (oldTrancheAmounts[i] != null) r.amount = oldTrancheAmounts[i]
    })

    calculatorTableStore.setRows([...rows])
  }

  get totalsByYear() {
    const map = new Map<number, number>()
    const start = this.initialPaymentDate.startOf('day')

    for (const r of calculatorTableStore.rows) {
      const months = Math.max(0, dayjs(r.dateISO).diff(start, 'month'))
      const yearIndex = Math.floor(months / 12) + 1
      map.set(yearIndex, (map.get(yearIndex) ?? 0) + r.amount)
    }

    return [...map.entries()].sort((a, b) => a[0] - b[0])
  }

  get npv() {
    const rate = this.discountRate
    let res = 0
    const now = dayjs()
    for (const row of calculatorTableStore.rows) {
      const tYears = Math.max(0, dayjs(row.dateISO).diff(now, 'month') / 12)
      res += row.amount / Math.pow(1 + rate, tYears)
    }
    return Math.round(res)
  }

  redistributeTranchesEven = () => {
    if (!this.totalCost) return
    const deposit = this.depositAmount
    const initial = this.initialPaymentAmount
    const remainder = Math.max(0, this.totalCost - deposit - initial)

    const tranches = calculatorTableStore.rows
      .filter((r) => r.type === 'Транш')
      .sort((a, b) => dayjs(a.dateISO).valueOf() - dayjs(b.dateISO).valueOf())

    const count = tranches.length
    if (count === 0) return

    const even = Math.floor(remainder / count)
    const tail = remainder - even * count

    tranches.forEach((r, i) => {
      r.amount = i === count - 1 ? even + tail : even
    })

    calculatorTableStore.setRows([...calculatorTableStore.rows])
  }
}

export const calculatorStore = new CalculatorStore()
