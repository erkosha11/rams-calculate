export const formatCurrencyKZT = (n: number) => n.toLocaleString('ru-RU') + ' ₸'

export const formatNumberWithSpaces = (value?: string | number | null) => {
  if (value == null) return ''
  const s = String(value)
  const [int, frac] = s.split('.')
  const intSpaced = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return frac ? `${intSpaced}.${frac}` : intSpaced
}

export const digitsOnly = (s: string) => (s ?? '').replace(/[^\d]/g, '')

export const parseNumberFromSpaces = (s: string): number | null => {
  const raw = digitsOnly(s)
  if (!raw) return null
  const n = Number(raw)
  return Number.isNaN(n) ? null : n
}

export const inputNumberParser = (displayValue?: string): number => {
  const s = (displayValue ?? '')
    .replace(/\s/g, '')
    .replace(/,/g, '.')
    .replace(/[^\d.]/g, '')

  if (s === '') return 0
  const n = Number(s)
  return Number.isNaN(n) ? 0 : n
}
