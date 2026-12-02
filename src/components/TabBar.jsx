import { NavLink } from 'react-router-dom'

// Simple inline SVG icons so the app has no icon font dependency
const icons = {
  scan: (
    <path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M7 8v8M10 8v8M13 8v8M17 8v8" />
  ),
  inventory: <path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10" />,
  runs: <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  stats: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
}

const tabs = [
  { to: '/scan', label: 'Scan', icon: 'scan' },
  { to: '/inventory', label: 'Inventory', icon: 'inventory' },
  { to: '/runs', label: 'Runs', icon: 'runs' },
  { to: '/stats', label: 'Stats', icon: 'stats' },
]

export default function TabBar() {
  return (
    <nav className="tabbar" aria-label="Main navigation">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          // NavLink passes isActive so the current tab can be highlighted
          className={({ isActive }) => `tabbar__link${isActive ? ' is-active' : ''}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="tabbar__icon">
            {icons[tab.icon]}
          </svg>
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
