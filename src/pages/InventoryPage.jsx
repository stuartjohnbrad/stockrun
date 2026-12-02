import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import ItemCard from '../components/ItemCard.jsx'
import { useItems } from '../hooks/useItems.js'

const filters = ['all', 'bought', 'listed', 'sold']

export default function InventoryPage() {
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const items = useItems({ status, search })

  return (
    <>
      <PageHeader title="Inventory" subtitle="List of stock" />

      <input
        className="search"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search name, barcode or shop"
        aria-label="Search inventory"
      />

      {/* filter chips; the active one gets highlighted like the tab bar */}
      <div className="chips" role="group" aria-label="Filter by status">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            className={`chip${status === f ? ' is-active' : ''}`}
            aria-pressed={status === f}
            onClick={() => setStatus(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          {/* "no stock" only when the cupboard is genuinely bare,
           otherwise a filter or search just matched nothing */}
          <p>{status === 'all' && search.trim() === '' ? 'No stock yet.' : 'Nothing matches.'}</p>
        </div>
      ) : (
        <ul className="item-list">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
