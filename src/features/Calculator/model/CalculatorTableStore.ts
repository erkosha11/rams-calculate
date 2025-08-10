import { makeAutoObservable } from 'mobx'
import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import { calculatorLeftStore, calculatorStore, type PaymentRow, type PaymentKind } from 'features/Calculator'
import { uid } from 'shared/utils'

export class CalculatorTableStore {
  rows: PaymentRow[] = []

  editingId: string | null = null
  draftAmount = 0

  constructor () {
    makeAutoObservable(this)
    dayjs.locale('ru')
  }

  get count () {
    return this.rows.length
  }

  addRow = (type: PaymentKind = 'Транш') => {
    const lastTranche = [...this.rows].reverse().find(r => r.type === 'Транш')
    const baseRow = lastTranche ?? this.rows.find(r => r.type === 'ПВ')
    const base = baseRow ? dayjs(baseRow.dateISO) : dayjs().startOf('month')
    const next = base.add(1, 'month')

    this.rows.push({
      id: uid(),
      type,
      dayOfMonth: baseRow?.dayOfMonth ?? 2,
      dateISO: next.toISOString(),
      amount: 0
    })

    const tranchesCount = this.rows.filter(r => r.type === 'Транш').length
    calculatorLeftStore.paymentsCount = tranchesCount
    calculatorLeftStore.draft.paymentsCount = tranchesCount

    calculatorStore.redistributeTranchesEven()
  }

  removeRow = (id: string) => {
    this.rows = this.rows.filter(r => r.id !== id)

    const tranchesCount = this.rows.filter(r => r.type === 'Транш').length
    calculatorLeftStore.paymentsCount = tranchesCount
    calculatorLeftStore.draft.paymentsCount = tranchesCount

    calculatorStore.redistributeTranchesEven()
  }

  replaceRows = (rows: PaymentRow[]) => {
    this.rows = rows
  }

  setRows = (rows: PaymentRow[]) => {
    this.rows = rows
  }

  moveRow = (dragIndex: number, hoverIndex: number) => {
    const updated = [...this.rows]
    const [moved] = updated.splice(dragIndex, 1)
    updated.splice(hoverIndex, 0, moved)
    this.rows = updated
  }

  setDateISO = (id: string, iso: string) => {
    const row = this.rows.find(r => r.id === id)
    if (row) row.dateISO = iso
  }

  setDayOfMonth = (id: string, day: number) => {
    const row = this.rows.find(r => r.id === id)
    if (row) row.dayOfMonth = day
  }

  setType = (id: string, type: PaymentKind) => {
    const row = this.rows.find(r => r.id === id)
    if (row) row.type = type
  }

  startEditAmount = (id: string, value: number) => {
    this.editingId = id
    this.draftAmount = value
  }

  changeDraftAmount = (value: number | null) => {
    this.draftAmount = value ?? 0
  }

  saveAmount = () => {
    if (!this.editingId) return
    const idx = this.rows.findIndex(r => r.id === this.editingId)
    if (idx === -1) { this.editingId = null; return }

    const edited = this.rows[idx]
    const diff = this.draftAmount - edited.amount
    edited.amount = this.draftAmount

    const tranches = this.rows.filter(r => r.type === 'Транш')
    if (edited.type === 'Транш' && tranches.length > 0) {
      const last = tranches[tranches.length - 1]
      if (last.id !== edited.id) {
        last.amount = Math.max(0, last.amount - diff)
      }
    }

    this.editingId = null
  }

  cancelAmount = () => {
    this.editingId = null
  }
}

export const calculatorTableStore = new CalculatorTableStore()