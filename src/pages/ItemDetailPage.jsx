import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import ItemForm from '../components/ItemForm.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { useItem, updateItem, deleteItem, markListed, markSold } from '../hooks/useItems.js'
import { useObjectUrl } from '../hooks/useObjectUrl.js'
import { formatGBP, formatGBPSigned, formatDate, profitFor } from '../lib/format.js'

// whole or two-decimal pounds; the browser rejects "abc" or "12,50" before submit
const PRICE_PATTERN = '\\d+(\\.\\d{1,2})?'

/* /inventory/:id — view one item, edit its details, move it through
 bought -> listed -> sold, or delete it with a confirmation */
export default function ItemDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const item = useItem(id)
  const photoUrl = useObjectUrl(item?.photo)

  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [listPrice, setListPrice] = useState('')
  const [soldPrice, setSoldPrice] = useState('')

  // useItem gives undefined while loading and null for an id that doesn't exist
  if (item === undefined) {
    return <PageHeader title="Item" subtitle="Loading…" />
  }

  if (item === null) {
    return (
      <>
        <PageHeader title="Item" />
        <div className="empty-state">
          <p>Item not found.</p>
        </div>
      </>
    )
  }

  const profit = profitFor(item)

  async function handleDelete() {
    await deleteItem(id)
    // replace so the Back button doesn't land on the deleted item
    navigate('/inventory', { replace: true })
  }

  // prefill the form with the numbers already on the item
  const formInitial = {
    ...item,
    buyPrice: item.buyPrice ?? '',
    listPrice: item.listPrice ?? '',
    soldPrice: item.soldPrice ?? '',
  }

  return (
    <>
      <PageHeader
        title={item.name}
        subtitle={`Added ${formatDate(item.createdAt)}`}
        action={<StatusBadge status={item.status} />}
      />

      {editing ? (
        <ItemForm
          initial={formInitial}
          submitLabel="Save changes"
          onSubmit={async (data) => {
            await updateItem(id, data)
            setEditing(false)
          }}
        />
      ) : (
        <div className="detail">
          {photoUrl && <img src={photoUrl} alt={item.name} className="detail__photo" />}

          <dl className="detail__grid">
            <div>
              <dt>Bought for</dt>
              <dd>{formatGBP(item.buyPrice)}</dd>
            </div>
            <div>
              <dt>Shop</dt>
              <dd>{item.shop || '—'}</dd>
            </div>
            <div>
              <dt>Barcode</dt>
              <dd>{item.barcode || '—'}</dd>
            </div>
            {item.listPrice != null && (
              <div>
                <dt>Listed at</dt>
                <dd>{formatGBP(item.listPrice)}</dd>
              </div>
            )}
            {item.soldPrice != null && (
              <div>
                <dt>Sold for</dt>
                <dd>{formatGBP(item.soldPrice)}</dd>
              </div>
            )}
            {profit != null && (
              <div>
                <dt>Profit</dt>
                <dd className={profit >= 0 ? 'profit' : 'profit profit--loss'}>
                  {formatGBPSigned(profit)}
                </dd>
              </div>
            )}
          </dl>

          {item.notes && <p className="detail__notes">{item.notes}</p>}

          {/* the next step in the lifecycle, depending on current status.
           each is a real form so the browser validates the pattern and
           the phone's Go key submits */}
          {item.status === 'bought' && (
            <form
              className="next-step"
              onSubmit={(e) => {
                e.preventDefault()
                markListed(id, Number(listPrice))
              }}
            >
              <label className="field">
                <span>List price (£)</span>
                <input
                  value={listPrice}
                  onChange={(e) => setListPrice(e.target.value)}
                  inputMode="decimal"
                  pattern={PRICE_PATTERN}
                  required
                  placeholder="0.00"
                />
              </label>
              <button type="submit" className="btn btn--primary">
                Mark as listed
              </button>
            </form>
          )}

          {item.status === 'listed' && (
            <form
              className="next-step"
              onSubmit={(e) => {
                e.preventDefault()
                markSold(id, Number(soldPrice))
              }}
            >
              <label className="field">
                <span>Sold price (£)</span>
                <input
                  value={soldPrice}
                  onChange={(e) => setSoldPrice(e.target.value)}
                  inputMode="decimal"
                  pattern={PRICE_PATTERN}
                  required
                  placeholder={item.listPrice != null ? String(item.listPrice) : '0.00'}
                />
              </label>
              <button type="submit" className="btn btn--primary">
                Mark as sold
              </button>
            </form>
          )}

          <div className="detail__actions">
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {confirmingDelete && (
        <ConfirmDialog
          title="Delete item?"
          message={`"${item.name}" will be removed permanently.`}
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={handleDelete}
        />
      )}
    </>
  )
}
