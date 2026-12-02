import Dexie from 'dexie'

/* IndexedDB through Dexie. Chosen over localStorage because it stores
 objects and Blobs (photos arrive in Stage 3), supports indexes for
 filtering by status, and is not capped at around 5 MB */

export const db = new Dexie('stockrun')

db.version(1).stores({
  // only fields we query or sort by need an index; the rest just sit on the object
  items: '++id, status, runId, barcode, createdAt',
  runs: '++id, startedAt, endedAt',
})
