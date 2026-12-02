import { useState } from 'react'
import PhotoCapture from './PhotoCapture.jsx'

// whole or two-decimal pounds; the browser rejects "abc" or "12,50" before submit
const PRICE_PATTERN = '\\d+(\\.\\d{1,2})?'

/* Controlled form shared by the Scan page (add) and the detail page
 (edit). Prices are typed as text then stored as numbers in pounds,
 with an empty box meaning null rather than 0 */
export default function ItemForm({ initial = {}, onSubmit, submitLabel = 'Save item' }) {
  const [form, setForm] = useState({
    name: '',
    barcode: '',
    buyPrice: '',
    shop: '',
    notes: '',
    listPrice: '',
    soldPrice: '',
    ...initial,
  })

  // the photo lives outside the text state: a Blob can't sit in an input's value
  const [photo, setPhoto] = useState(initial.photo ?? null)

  /* list and sold price only make sense once the item reaches that
   status, otherwise the prices and the status can disagree.
   Scan passes no initial, so both stay hidden there */
  const status = initial.status ?? 'bought'

  // one change handler for every field, keyed off the input's name attribute
  function handleChange(e) {
    const { name, value } = e.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSubmit({
      name: form.name.trim(),
      barcode: form.barcode.trim(),
      buyPrice: toNumber(form.buyPrice),
      shop: form.shop.trim(),
      notes: form.notes.trim(),
      listPrice: toNumber(form.listPrice),
      soldPrice: toNumber(form.soldPrice),
      photo,
    })
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Name</span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          placeholder="e.g. LEGO Star Wars set"
        />
      </label>

      <label className="field">
        <span>Barcode</span>
        {/* numeric keyboards pop up on phones thanks to inputMode */}
        <input
          name="barcode"
          value={form.barcode}
          onChange={handleChange}
          inputMode="numeric"
          placeholder="Type it in for now"
        />
      </label>

      <div className="field-row">
        <label className="field">
          <span>Buy price (£)</span>
          <input
            name="buyPrice"
            value={form.buyPrice}
            onChange={handleChange}
            inputMode="decimal"
            pattern={PRICE_PATTERN}
            required
            placeholder="0.00"
          />
        </label>

        <label className="field">
          <span>Shop</span>
          <input
            name="shop"
            value={form.shop}
            onChange={handleChange}
            placeholder="e.g. CeX"
          />
        </label>
      </div>

      {(status === 'listed' || status === 'sold') && (
        <div className="field-row">
          <label className="field">
            <span>List price (£)</span>
            <input
              name="listPrice"
              value={form.listPrice}
              onChange={handleChange}
              inputMode="decimal"
              pattern={PRICE_PATTERN}
              required
              placeholder="0.00"
            />
          </label>

          {status === 'sold' && (
            <label className="field">
              <span>Sold price (£)</span>
              <input
                name="soldPrice"
                value={form.soldPrice}
                onChange={handleChange}
                inputMode="decimal"
                pattern={PRICE_PATTERN}
                required
                placeholder="0.00"
              />
            </label>
          )}
        </div>
      )}

      <div className="field">
        <span>Photo</span>
        <PhotoCapture photo={photo} onChange={setPhoto} />
      </div>

      <label className="field">
        <span>Notes</span>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={3}
          placeholder="Condition, bundle contents, anything useful"
        />
      </label>

      <button type="submit" className="btn btn--primary">
        {submitLabel}
      </button>
    </form>
  )
}

// an empty box stays null; anything else is parsed as a number
function toNumber(value) {
  if (value === '' || value == null) return null
  const n = Number(value)
  return Number.isNaN(n) ? null : n
}
