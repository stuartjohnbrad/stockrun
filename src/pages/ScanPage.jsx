import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import ItemForm from '../components/ItemForm.jsx'
import { addItem } from '../hooks/useItems.js'

// manual entry for now; the barcode scanner replaces typing in Stage 3
export default function ScanPage() {
  // bumping the key remounts the form, which clears it after each save
  const [formKey, setFormKey] = useState(0)
  const [saved, setSaved] = useState(false)

  async function handleAdd(data) {
    await addItem(data)
    setFormKey((k) => k + 1)
    setSaved(true)
  }

  return (
    <>
      <PageHeader title="Scan" subtitle="Add stock as you buy it" />
      {saved && <p className="notice">Item saved to inventory.</p>}
      <ItemForm key={formKey} submitLabel="Add to inventory" onSubmit={handleAdd} />
    </>
  )
}
