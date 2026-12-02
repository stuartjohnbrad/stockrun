import PageHeader from '../components/PageHeader.jsx'

// Placeholder
export default function InventoryPage() {
  return (
    <>
      <PageHeader title="Inventory" subtitle="List of stock" />
      <div className="empty-state">
        <p>No stock yet.</p>
      </div>
    </>
  )
}
