import PageHeader from '../components/PageHeader.jsx'

// placeholder 
export default function ScanPage() {
  return (
    <>
      <PageHeader title="Scan" subtitle="Add stock as you buy it" />
      <div className="empty-state">
        <p>barcode scanner</p>
      </div>
    </>
  )
}
