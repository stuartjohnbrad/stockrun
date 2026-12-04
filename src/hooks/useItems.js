import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db.js'

/* Every item read and write goes through this hook.
 useLiveQuery re-runs whenever the items table changes, so the
 inventory list, detail page and stats stay in sync automatically
 with no manual refetching */

export function useItems({ status = 'all', search = '' } = {}) {
  const items = useLiveQuery(async () => {
    const query =
      status === 'all'
        ? db.items.toCollection()
        : db.items.where('status').equals(status)

    // newest first, so the latest purchase sits at the top
    let rows = await query.reverse().sortBy('createdAt')

    // search runs in JS rather than an index so it can match part of a word
    const term = search.trim().toLowerCase()
    if (term) {
      rows = rows.filter((item) =>
        [item.name, item.barcode, item.shop]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(term)),
      )
    }
    return rows
  }, [status, search])

  // undefined while the query is still running; an empty list is easier to render
  return items ?? []
}

/* single item for the detail page. Coalescing to null keeps the two
 failure modes apart: undefined means still loading, null means not found */
export function useItem(id) {
  return useLiveQuery(async () => (await db.items.get(Number(id))) ?? null, [id])
}

// the write helpers return Dexie's own promise, so callers can still await them
export function addItem(data) {
  return db.items.add({
    status: 'bought', // everything starts life as bought
    runId: null, // ScanPage sets this when a run is active
    createdAt: Date.now(),
    ...data,
  })
}

export function updateItem(id, changes) {
  return db.items.update(Number(id), changes)
}

export function deleteItem(id) {
  return db.items.delete(Number(id))
}

export function markListed(id, listPrice) {
  return db.items.update(Number(id), {
    status: 'listed',
    listPrice,
    listedAt: Date.now(),
  })
}

export function markSold(id, soldPrice) {
  return db.items.update(Number(id), {
    status: 'sold',
    soldPrice,
    soldAt: Date.now(),
  })
}

// find an item we have bought before so its name can pre-fill the add form
export function findByBarcode(barcode) {
  return db.items.where('barcode').equals(barcode).first()
}

// every item in the database, for stats and CSV export
export function useAllItems() {
  const items = useLiveQuery(() => db.items.toArray(), [])
  return items ?? []
}
