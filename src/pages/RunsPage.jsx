import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import {
  useActiveRun,
  useRunsWithTotals,
  useRunItems,
  runTotals,
  startRun,
  endRun,
} from '../hooks/useRuns.js'
import { useGeolocation } from '../hooks/useGeolocation.js'
import { formatMiles } from '../lib/distance.js'
import { formatGBP, formatDateTime } from '../lib/format.js'

/* Active run banner up top, past runs below. Starting a run asks for
 the current position so the mileage estimate has an anchor point */
export default function RunsPage() {
  const activeRun = useActiveRun()
  const runs = useRunsWithTotals()
  const activeItems = useRunItems(activeRun?.id ?? null)
  const { getPosition, loading, error } = useGeolocation()
  const [confirmingEnd, setConfirmingEnd] = useState(false)

  async function handleStart() {
    const position = await getPosition()
    await startRun(position)
  }

  const past = runs.filter((run) => run.endedAt != null)
  const activeTotals = runTotals(activeItems)

  return (
    <>
      <PageHeader title="Runs" subtitle="Group purchases into stock runs" />

      {activeRun ? (
        <div className="run-banner">
          <div className="run-banner__info">
            <strong>Run in progress</strong>
            <span>
              Started {formatDateTime(activeRun.startedAt)} · {activeTotals.count} items ·{' '}
              {formatGBP(activeTotals.spend)}
            </span>
            {/* a run started without a location still works, just with rougher mileage */}
            {!activeRun.start && (
              <span className="run-banner__warn">no start location saved</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setConfirmingEnd(true)}
          >
            End run
          </button>
        </div>
      ) : (
        <>
          {error && <p className="notice notice--error">{error}</p>}
          <button
            type="button"
            className="btn btn--primary run-start"
            onClick={handleStart}
            disabled={loading}
          >
            {loading ? 'Getting your location…' : 'Start a run'}
          </button>
        </>
      )}

      {past.length === 0 ? (
        <div className="empty-state">
          <p>No past runs yet.</p>
        </div>
      ) : (
        <ul className="item-list">
          {past.map((run) => (
            <li key={run.id}>
              <Link to={`/runs/${run.id}`} className="item-card">
                <div className="item-card__main">
                  <span className="item-card__name">{formatDateTime(run.startedAt)}</span>
                  <span className="item-card__meta">
                    {run.count} items · {formatGBP(run.spend)} spent · {formatMiles(run.miles)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* ending a run cannot be undone, so it gets a confirmation */}
      {confirmingEnd && (
        <ConfirmDialog
          title="End run?"
          message="You will not be able to add items to this run afterwards."
          confirmLabel="End run"
          danger={false}
          onCancel={() => setConfirmingEnd(false)}
          onConfirm={() => {
            setConfirmingEnd(false)
            endRun(activeRun.id)
          }}
        />
      )}
    </>
  )
}
