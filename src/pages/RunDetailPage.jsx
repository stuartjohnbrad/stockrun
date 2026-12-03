import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import { useRun, useRunItems, runTotals, groupStops } from '../hooks/useRuns.js'
import { routeMiles, mileageAllowance, formatMiles } from '../lib/distance.js'
import { formatGBP, formatDateTime } from '../lib/format.js'
import { shareRun } from '../lib/share.js'

/* /runs/:id — the stops of one run in time order, the items bought at
 each, plus spend and an estimated mileage for the trip */
export default function RunDetailPage() {
  const { id } = useParams()
  const run = useRun(id)
  const items = useRunItems(id)
  const [shareFeedback, setShareFeedback] = useState(null)

  // same split as the item detail page: undefined loading, null not found
  if (run === undefined) {
    return <PageHeader title="Run" subtitle="Loading…" />
  }

  if (run === null) {
    return (
      <>
        <PageHeader title="Run" />
        <div className="empty-state">
          <p>Run not found.</p>
        </div>
      </>
    )
  }

  const { count, spend } = runTotals(items)
  // consecutive grouping: two branches of the same chain are two stops
  const stops = groupStops(items)

  const miles = routeMiles(
    run.start,
    stops.filter((stop) => stop.location).map((stop) => stop.location),
  )

  // a one-line summary for the share sheet or the clipboard
  async function handleShare() {
    const summary = `Stock run ${formatDateTime(run.startedAt)}: ${count} items, ${formatGBP(
      spend,
    )} spent, ${formatMiles(miles)} estimated (${formatGBP(
      mileageAllowance(miles),
    )} mileage allowance).`
    const result = await shareRun(summary)
    if (result === 'copied') setShareFeedback('Summary copied to the clipboard.')
  }

  return (
    <>
      <PageHeader
        title="Stock run"
        subtitle={`${formatDateTime(run.startedAt)} → ${
          run.endedAt ? formatDateTime(run.endedAt) : 'still going'
        }`}
        action={
          <button type="button" className="btn" onClick={handleShare}>
            Share
          </button>
        }
      />

      {shareFeedback && <p className="notice">{shareFeedback}</p>}

      <dl className="detail__grid">
        <div>
          <dt>Items</dt>
          <dd>{count}</dd>
        </div>
        <div>
          <dt>Spend</dt>
          <dd>{formatGBP(spend)}</dd>
        </div>
        <div>
          <dt>Estimated mileage</dt>
          <dd>{formatMiles(miles)}</dd>
        </div>
        <div>
          <dt>Mileage allowance</dt>
          <dd>{formatGBP(mileageAllowance(miles))}</dd>
        </div>
      </dl>

      <h2 className="section-title">Stops</h2>
      {stops.length === 0 ? (
        <div className="empty-state">
          <p>No items in this run yet.</p>
        </div>
      ) : (
        <ol className="stop-list">
          {stops.map((stop, index) => (
            // keyed by index: two stops can share a shop name
            <li key={index} className="stop">
              <div className="stop__header">
                <span className="stop__number">{index + 1}</span>
                <strong>{stop.name}</strong>
                {stop.location ? (
                  /* q=lat,lng works in Google Maps on every phone */
                  <a
                    href={`https://www.google.com/maps?q=${stop.location.lat},${stop.location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open in Maps
                  </a>
                ) : (
                  <span className="stop__noloc">no location saved</span>
                )}
              </div>
              <ul className="stop__items">
                {stop.items.map((item) => (
                  <li key={item.id}>
                    <Link to={`/inventory/${item.id}`}>{item.name}</Link>
                    <span>{formatGBP(item.buyPrice)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
