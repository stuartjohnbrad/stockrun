import { lazy, Suspense, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import ItemForm from '../components/ItemForm.jsx'
import { addItem, updateItem, findByBarcode } from '../hooks/useItems.js'
import { useActiveRun } from '../hooks/useRuns.js'
import { useGeolocation } from '../hooks/useGeolocation.js'
import { buzz } from '../lib/haptics.js'

// lazy so the zxing library only downloads when the Scan tab is opened
const BarcodeScanner = lazy(() => import('../components/BarcodeScanner.jsx'))

/* Scan -> form flow: the camera reads a barcode, then the add form
 opens with that barcode filled in. Typing by hand stays possible
 for devices with no camera */
export default function ScanPage() {
  const [saved, setSaved] = useState(false)
  const [barcode, setBarcode] = useState(null) // null = still on the scanner
  const [prefillName, setPrefillName] = useState('')
  const activeRun = useActiveRun()
  const { getPosition, error: locationError } = useGeolocation()

  // called with the scanned code, or '' when the user skips scanning
  async function handleBarcode(code) {
    if (code) buzz() // a successful scan vibrates (Android only)
    /* the lookup must finish before the form mounts, otherwise it opens
     with an empty name and ignores the result when it arrives */
    const previous = code ? await findByBarcode(code) : null
    setPrefillName(previous?.name ?? '')
    setSaved(false)
    setBarcode(code)
  }

  async function handleAdd(data) {
    if (activeRun) {
      /* save first so the button responds instantly — GPS can take the
       full 10 s timeout indoors, and a frozen button invites a double
       tap that saves the item twice. The location attaches when it arrives */
      const id = await addItem({ ...data, runId: activeRun.id })
      buzz() // confirm the save with a vibration (Android only)
      setSaved(true)
      setBarcode(null)
      const position = await getPosition()
      if (position) await updateItem(id, { location: position })
    } else {
      await addItem(data)
      buzz()
      setSaved(true)
      setBarcode(null)
    }
  }

  return (
    <>
      <PageHeader title="Scan" subtitle="Add stock as you buy it" />

      {locationError && <p className="notice notice--error">{locationError}</p>}

      {barcode === null ? (
        <div className="scan-flow">
          {saved && <p className="notice">Item saved to inventory.</p>}
          {/* banner so you know items are being tagged with the run */}
          {activeRun && <p className="notice">Run in progress — items will be added to it.</p>}
          <Suspense
            fallback={
              <div className="empty-state">
                <p>Starting the scanner…</p>
              </div>
            }
          >
            <BarcodeScanner onScan={handleBarcode} />
          </Suspense>
          <p className="scan-flow__hint">Point the camera at a barcode</p>
          <button type="button" className="btn" onClick={() => handleBarcode('')}>
            Type the barcode in instead
          </button>
        </div>
      ) : (
        <ItemForm
          initial={{ barcode, name: prefillName }}
          submitLabel="Add to inventory"
          onSubmit={handleAdd}
        />
      )}
    </>
  )
}
