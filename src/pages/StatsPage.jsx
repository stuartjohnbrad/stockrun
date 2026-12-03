import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { useAllItems } from '../hooks/useItems.js'
import { useRunsWithTotals } from '../hooks/useRuns.js'
import { exportItemsCsv, exportRunsCsv } from '../lib/csv.js'
import { loadDemoData } from '../lib/demoData.js'
import { formatGBP, formatGBPSigned, profitFor } from '../lib/format.js'

/* Headline numbers plus a profit-by-month bar chart drawn as plain
 SVG, so no chart library is pulled into the bundle */
export default function StatsPage() {
  const items = useAllItems()
  const runs = useRunsWithTotals()
  const [confirmingDemo, setConfirmingDemo] = useState(false)

  const sold = items.filter((item) => item.status === 'sold')
  const spend = items.reduce((sum, item) => sum + (item.buyPrice ?? 0), 0)
  const revenue = sold.reduce((sum, item) => sum + (item.soldPrice ?? 0), 0)
  const costOfSold = sold.reduce((sum, item) => sum + (item.buyPrice ?? 0), 0)
  const profit = revenue - costOfSold
  const roi = costOfSold > 0 ? (profit / costOfSold) * 100 : null
  const unsoldValue = items
    .filter((item) => item.status !== 'sold')
    .reduce((sum, item) => sum + (item.buyPrice ?? 0), 0)

  // profit grouped by calendar month, keyed "2026-12" so it sorts correctly
  const profitByMonth = new Map()
  for (const item of sold) {
    const d = new Date(item.soldAt ?? item.createdAt)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    profitByMonth.set(key, (profitByMonth.get(key) ?? 0) + (profitFor(item) ?? 0))
  }
  const months = [...profitByMonth.entries()].sort(([a], [b]) => a.localeCompare(b))
  const maxProfit = Math.max(...months.map(([, value]) => Math.abs(value)), 1)

  // chart geometry: the zero line sits in the middle so losses can go down
  const chartHeight = 120
  const barWidth = 32
  const barGap = 16
  const mid = chartHeight / 2
  const chartWidth = months.length * (barWidth + barGap) + barGap

  return (
    <>
      <PageHeader title="Stats" subtitle="How the reselling is going" />

      <dl className="detail__grid">
        <div>
          <dt>Total spend</dt>
          <dd>{formatGBP(spend)}</dd>
        </div>
        <div>
          <dt>Revenue</dt>
          <dd>{formatGBP(revenue)}</dd>
        </div>
        <div>
          <dt>Profit</dt>
          <dd className={profit >= 0 ? 'profit' : 'profit profit--loss'}>
            {formatGBPSigned(profit)}
          </dd>
        </div>
        <div>
          <dt>ROI</dt>
          <dd>{roi != null ? `${roi.toFixed(0)}%` : '—'}</dd>
        </div>
        <div>
          <dt>Unsold stock value</dt>
          <dd>{formatGBP(unsoldValue)}</dd>
        </div>
      </dl>

      <h2 className="section-title">Profit by month</h2>
      {months.length === 0 ? (
        <div className="empty-state">
          <p>Sell something and the chart appears here.</p>
        </div>
      ) : (
        <div className="chart">
          {/* drawn at 1:1 size with headroom above the zero line,
           so tall value labels are not clipped; overflow-x scrolls instead */}
          <svg width={chartWidth} height={chartHeight + 50} viewBox={`0 -16 ${chartWidth} ${chartHeight + 50}`}>
            {/* zero line */}
            <line x1="0" x2={chartWidth} y1={mid} y2={mid} className="chart__axis" />
            {months.map(([key, value], i) => {
              const height = (Math.abs(value) / maxProfit) * (mid - 8)
              const x = barGap + i * (barWidth + barGap)
              const positive = value >= 0
              const monthLabel = new Date(`${key}-01T00:00:00`).toLocaleDateString('en-GB', {
                month: 'short',
              })
              return (
                <g key={key}>
                  <rect
                    x={x}
                    y={positive ? mid - height : mid}
                    width={barWidth}
                    height={height}
                    rx="4"
                    className={positive ? 'chart__bar--pos' : 'chart__bar--neg'}
                  />
                  <text
                    x={x + barWidth / 2}
                    y={positive ? mid - height - 5 : mid + height + 12}
                    className="chart__value"
                    textAnchor="middle"
                  >
                    {formatGBPSigned(value)}
                  </text>
                  <text x={x + barWidth / 2} y={chartHeight + 28} className="chart__label" textAnchor="middle">
                    {monthLabel}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      )}

      <h2 className="section-title">Data</h2>
      <div className="data-actions">
        <button type="button" className="btn" onClick={() => exportItemsCsv(items)}>
          Export items CSV
        </button>
        <button type="button" className="btn" onClick={() => exportRunsCsv(runs)}>
          Export runs CSV
        </button>
        <button type="button" className="btn" onClick={() => setConfirmingDemo(true)}>
          Load demo data
        </button>
      </div>

      {/* demo data wipes the database, so it asks first */}
      {confirmingDemo && (
        <ConfirmDialog
          title="Load demo data?"
          message="This replaces everything currently stored with sample items and a sample run."
          confirmLabel="Load data"
          danger={false}
          onCancel={() => setConfirmingDemo(false)}
          onConfirm={async () => {
            await loadDemoData()
            setConfirmingDemo(false)
          }}
        />
      )}
    </>
  )
}
