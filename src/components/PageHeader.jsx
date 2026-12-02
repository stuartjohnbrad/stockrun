/* Reusable page header: title, subtitle and an optional action
 (button or link) pinned to the right-hand side */
export default function PageHeader({ title, subtitle, action }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
