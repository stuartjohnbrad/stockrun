import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db.js'
import { routeMiles } from '../lib/distance.js'

/* Runs group the purchases made on one trip. Only one run can be
 active at a time; ending it just stamps endedAt on the row */

// the run currently in progress: undefined while loading, null when there is none
export function useActiveRun() {
  return useLiveQuery(
    // endedAt is null for the active run, and null cannot go in an index,
    // so a table filter it is (the runs table stays small)
    async () => (await db.runs.filter((run) => run.endedAt == null).first()) ?? null,
    [],
  )
}

// one run for the detail page, same loading/null split as useItem
export function useRun(id) {
  return useLiveQuery(async () => (await db.runs.get(Number(id))) ?? null, [id])
}

// the items bought during a run, oldest first so stops read in time order
export function useRunItems(runId) {
  const items = useLiveQuery(
    async () =>
      runId == null
        ? []
        : db.items.where('runId').equals(Number(runId)).sortBy('createdAt'),
    [runId],
  )
  return items ?? []
}

/* every run with totals and mileage attached, newest first.
 "totals per run" is a join, so it is done in one live query rather
 than one query per row */
export function useRunsWithTotals() {
  const rows = useLiveQuery(async () => {
    const runs = await db.runs.reverse().sortBy('startedAt')
    return Promise.all(
      runs.map(async (run) => {
        const items = await db.items.where('runId').equals(run.id).toArray()
        // createdAt order keeps stops in time order for the mileage route
        items.sort((a, b) => a.createdAt - b.createdAt)
        const stops = groupStops(items)
        return {
          ...run,
          ...runTotals(items),
          miles: routeMiles(
            run.start,
            stops.filter((stop) => stop.location).map((stop) => stop.location),
          ),
        }
      }),
    )
  }, [])
  return rows ?? []
}

// spend and item count for a run's items
export function runTotals(items) {
  return {
    count: items.length,
    spend: items.reduce((sum, item) => sum + (item.buyPrice ?? 0), 0),
  }
}

/* group consecutive items into stops: a new stop starts whenever the
 shop name differs from the previous item's, so two branches of the
 same chain count as two stops with their own locations */
export function groupStops(items) {
  const stops = []
  for (const item of items) {
    const name = item.shop?.trim() || 'Unknown shop'
    const last = stops[stops.length - 1]
    if (!last || last.name.toLowerCase() !== name.toLowerCase()) {
      stops.push({ name, location: item.location ?? null, items: [item] })
    } else {
      last.items.push(item)
      if (!last.location && item.location) last.location = item.location
    }
  }
  return stops
}

// start saves the position so the mileage route has an anchor point
export function startRun(startPosition) {
  return db.runs.add({
    startedAt: Date.now(),
    endedAt: null,
    start: startPosition, // { lat, lng, accuracy } or null
  })
}

export function endRun(id) {
  return db.runs.update(Number(id), { endedAt: Date.now() })
}
