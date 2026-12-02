import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge.jsx'
import { formatGBP, formatGBPSigned, profitFor } from '../lib/format.js'

/* One row in the inventory list showing the numbers that matter at a
 glance. The whole card is a link so it is easy to tap on a phone */
export default function ItemCard({ item }) {
  const profit = profitFor(item)

  return (
    <Link to={`/inventory/${item.id}`} className="item-card">
      <div className="item-card__main">
        <span className="item-card__name">{item.name}</span>
        <span className="item-card__meta">
          {formatGBP(item.buyPrice)}
          {item.shop ? ` · ${item.shop}` : ''}
        </span>
      </div>
      <div className="item-card__side">
        <StatusBadge status={item.status} />
        {/* profit only shows once sold; green for gains, red for losses */}
        {profit != null && (
          <span className={profit >= 0 ? 'profit' : 'profit profit--loss'}>
            {formatGBPSigned(profit)}
          </span>
        )}
      </div>
    </Link>
  )
}
