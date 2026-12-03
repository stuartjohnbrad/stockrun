/* Shared formatting helpers so money and dates look the same on every screen */

const gbp = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
})

// signed variant for profit: gains get a + so they read as good news at a glance
const gbpSigned = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  signDisplay: 'exceptZero',
})

// formatGBP(12.5) -> £12.50, anything missing shows as a dash
export function formatGBP(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return gbp.format(Number(value))
}

// formatGBPSigned(12.5) -> +£12.50, formatGBPSigned(-3) -> -£3.00
export function formatGBPSigned(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  return gbpSigned.format(Number(value))
}

export function formatDate(timestamp) {
  if (!timestamp) return '—'
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// date plus time, e.g. "3 Dec, 14:02"; used for run start and end times
export function formatDateTime(timestamp) {
  if (!timestamp) return '—'
  return new Date(timestamp).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/* profit only counts once the item is actually sold;
 before then the money is just tied up in stock */
export function profitFor(item) {
  if (item.status !== 'sold' || item.soldPrice == null) return null
  return item.soldPrice - item.buyPrice
}
