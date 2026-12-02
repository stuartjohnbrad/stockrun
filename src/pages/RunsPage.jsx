import PageHeader from '../components/PageHeader.jsx'

// Placeholder 
export default function RunsPage() {
  return (
    <>
      <PageHeader title="Runs" subtitle="Trips and mileage" />
      <div className="empty-state">
        <p>No runs yet.</p>
      </div>
    </>
  )
}
