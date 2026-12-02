import { lazy, Suspense, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import ItemForm from '../components/ItemForm.jsx'
import { addItem, findByBarcode } from '../hooks/useItems.js'

// lazy so the zxing library only downloads when the Scan tab is opened
const BarcodeScanner = lazy(() => import('../components/BarcodeScanner.jsx'))

/* Scan -> form flow: the camera reads a barcode, then the add form
 opens with that barcode filled in. Typing by hand stays possible
 for devices with no camera */
export default function ScanPage() {
  const [saved, setSaved] = useState(false)
  const [barcode, setBarcode] = useState(null) // null = still on the scanner
  const [prefillName, setPrefillName] = useState('')

  // called with the scanned code, or '' when the user skips scanning
  async function handleBarcode(code) {
    /* the lookup must finish before the form mounts, otherwise it opens
     with an empty name and ignores the result when it arrives */
    const previous = code ? await findByBarcode(code) : null
    setPrefillName(previous?.name ?? '')
    setSaved(false)
    setBarcode(code)
  }

  async function handleAdd(data) {
    await addItem(data)
    setSaved(true)
    setBarcode(null) // back to the scanner for the next item
  }

  return (
    <>
      <PageHeader title="Scan" subtitle="Add stock as you buy it" />

      {barcode === null ? (
        <div className="scan-flow">
          {saved && <p className="notice">Item saved to inventory.</p>}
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
