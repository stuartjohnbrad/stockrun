/* Builds CSV text and downloads it as a Blob, so export works
 entirely offline with no server involved */
import { profitFor } from './format.js'

// quotes only when the cell could break a row, doubling any quotes inside it
function escapeCell(value) {
  if (value == null) return ''
  const s = String(value)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function toCsv(headers, rows) {
  const lines = [headers.map(escapeCell).join(',')]
  for (const row of rows) lines.push(row.map(escapeCell).join(','))
  // CRLF rows so Excel parses the file cleanly on Windows
  return lines.join('\r\n')
}

function downloadCsv(filename, csv) {
  // the byte-order mark stops Excel mangling £ and accented characters
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// timestamps become ISO strings; empty when the event has not happened
function iso(timestamp) {
  return timestamp ? new Date(timestamp).toISOString() : ''
}

export function exportItemsCsv(items) {
  const headers = [
    'id', 'name', 'barcode', 'status', 'shop',
    'buyPrice', 'listPrice', 'soldPrice', 'profit',
    'runId', 'createdAt', 'soldAt',
  ]
  const rows = items.map((item) => [
    item.id,
    item.name,
    item.barcode,
    item.status,
    item.shop,
    item.buyPrice,
    item.listPrice,
    item.soldPrice,
    profitFor(item),
    item.runId,
    iso(item.createdAt),
    iso(item.soldAt),
  ])
  downloadCsv('stockrun-items.csv', toCsv(headers, rows))
}

// runs arrive with totals and miles attached, straight from useRunsWithTotals
export function exportRunsCsv(runs) {
  const headers = ['id', 'startedAt', 'endedAt', 'items', 'spend', 'estimatedMiles']
  const rows = runs.map((run) => [
    run.id,
    iso(run.startedAt),
    iso(run.endedAt),
    run.count,
    run.spend,
    // a plain number, not "1.3 mi", so Excel can sum the column
    run.miles.toFixed(1),
  ])
  downloadCsv('stockrun-runs.csv', toCsv(headers, rows))
}
