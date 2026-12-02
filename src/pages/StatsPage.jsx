import PageHeader from '../components/PageHeader.jsx'

// Placeholder
export default function StatsPage() {
  return (
    <>
      <PageHeader title="Stats" subtitle="Spend, sales and profit" />
      <div className="empty-state">
        <p>Stats will appear once you've logged some stock.</p>
      </div>
    </>
  )
}
