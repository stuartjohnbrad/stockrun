import { Navigate, Route, Routes } from 'react-router-dom'
import TabBar from './components/TabBar.jsx'
import UpdateToast from './components/UpdateToast.jsx'
import ScanPage from './pages/ScanPage.jsx'
import InventoryPage from './pages/InventoryPage.jsx'
import ItemDetailPage from './pages/ItemDetailPage.jsx'
import RunsPage from './pages/RunsPage.jsx'
import RunDetailPage from './pages/RunDetailPage.jsx'
import StatsPage from './pages/StatsPage.jsx'

/* App shell: a scrolling content area above a fixed bottom tab bar.
 Bottom tabs were chosen over a hamburger menu because the app is used
 one handed in shops allowing you to navigate menus with thumbs  */
 
export default function App() {
  return (
    <div className="app">
      <main className="app__content">
        <Routes>
          <Route path="/" element={<Navigate to="/scan" replace />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/inventory/:id" element={<ItemDetailPage />} />
          <Route path="/runs" element={<RunsPage />} />
          <Route path="/runs/:id" element={<RunDetailPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="*" element={<Navigate to="/scan" replace />} />
        </Routes>
      </main>
      <TabBar />
      {/* offline / update messages from the service worker */}
      <UpdateToast />
    </div>
  )
}