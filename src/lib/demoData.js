import { db } from '../db/db.js'

/* Sample data for demos and the video. It replaces everything currently
 stored, so it is only loaded behind a confirmation on the Stats page */

const DAY = 24 * 60 * 60 * 1000

// shop coordinates around Newport, so the demo run has real stops and mileage
const BHF = { lat: 51.5878, lng: -2.9938, accuracy: 15 }
const CASH_CONVERTERS = { lat: 51.5901, lng: -2.9892, accuracy: 20 }
const RUN_START = { lat: 51.5842, lng: -3.0011, accuracy: 10 }

export async function loadDemoData() {
  const now = Date.now()

  // sold items spread across months so the profit chart has something to show
  const standaloneItems = [
    { name: 'LEGO Star Wars set', barcode: '5702017412031', status: 'sold', shop: 'CeX',
      buyPrice: 20, listPrice: 36, soldPrice: 38, runId: null,
      createdAt: now - 120 * DAY, listedAt: now - 119 * DAY, soldAt: now - 118 * DAY },
    { name: 'Dyson V6 battery', barcode: '5025155028665', status: 'sold', shop: 'Cash Converters',
      buyPrice: 8, listPrice: 22, soldPrice: 24, runId: null,
      createdAt: now - 96 * DAY, listedAt: now - 95 * DAY, soldAt: now - 92 * DAY },
    { name: 'Yamaha P-45 keyboard stand', barcode: '4957812598443', status: 'sold', shop: 'British Heart Foundation',
      buyPrice: 12, listPrice: 30, soldPrice: 27.5, runId: null,
      createdAt: now - 70 * DAY, listedAt: now - 68 * DAY, soldAt: now - 64 * DAY },
    { name: 'Pokemon SoulSilver (DS)', barcode: '0045496471129', status: 'sold', shop: 'CeX',
      buyPrice: 35, listPrice: 79, soldPrice: 85, runId: null,
      createdAt: now - 40 * DAY, listedAt: now - 39 * DAY, soldAt: now - 33 * DAY },
    { name: 'Barbour jacket, size M', barcode: '', status: 'sold', shop: 'British Heart Foundation',
      buyPrice: 15, listPrice: 45, soldPrice: 42, runId: null,
      createdAt: now - 25 * DAY, listedAt: now - 24 * DAY, soldAt: now - 20 * DAY },
    // one sold at a loss, so the chart and the numbers look honest
    { name: 'Smartwatch (cracked strap)', barcode: '4065466212877', status: 'sold', shop: 'Cash Converters',
      buyPrice: 22, listPrice: 18, soldPrice: 15, runId: null,
      createdAt: now - 12 * DAY, listedAt: now - 11 * DAY, soldAt: now - 6 * DAY },
    { name: 'DualSense controller', barcode: '0711719507272', status: 'listed', shop: 'CeX',
      buyPrice: 18, listPrice: 32, soldPrice: null, runId: null,
      createdAt: now - 10 * DAY, listedAt: now - 9 * DAY },
    { name: 'KitchenAid attachment set', barcode: '5056200857821', status: 'listed', shop: 'British Heart Foundation',
      buyPrice: 6.5, listPrice: 19, soldPrice: null, runId: null,
      createdAt: now - 8 * DAY, listedAt: now - 7 * DAY },
    { name: 'TI-84 calculator', barcode: '0033317207219', status: 'bought', shop: 'Cash Converters',
      buyPrice: 14, listPrice: null, soldPrice: null, runId: null,
      createdAt: now - 4 * DAY },
  ]

  // yesterday's run: two stops, each item carrying its shop's location
  const runItems = [
    { name: 'Vintage Pyrex bowl', barcode: '', status: 'bought', shop: 'British Heart Foundation',
      buyPrice: 3.5, listPrice: null, soldPrice: null,
      location: BHF, createdAt: now - DAY + 30 * 60 * 1000 },
    { name: 'Boxed Scrabble, complete', barcode: '', status: 'bought', shop: 'British Heart Foundation',
      buyPrice: 2, listPrice: null, soldPrice: null,
      location: BHF, createdAt: now - DAY + 45 * 60 * 1000 },
    { name: 'Nokia 3310, boxed', barcode: '0072480188403', status: 'listed', shop: 'Cash Converters',
      buyPrice: 10, listPrice: 28, soldPrice: null,
      location: CASH_CONVERTERS, createdAt: now - DAY + 2 * 60 * 60 * 1000 },
  ]

  await db.transaction('rw', db.items, db.runs, async () => {
    // wipe first so a second load never duplicates the demo
    await db.items.clear()
    await db.runs.clear()

    const runId = await db.runs.add({
      startedAt: now - DAY,
      endedAt: now - DAY + 3 * 60 * 60 * 1000,
      start: RUN_START,
    })

    await db.items.bulkAdd([
      ...standaloneItems,
      ...runItems.map((item) => ({ ...item, runId })),
    ])
  })
}
