import { useRegisterSW } from 'virtual:pwa-register/react'

/* Service-worker messages: "ready to work offline" after the first
 install, and "new version — reload" when a deploy changes the files */
export default function UpdateToast() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!offlineReady && !needRefresh) return null

  return (
    <div className="toast" role="status">
      <span>
        {needRefresh ? 'New version available — reload to update.' : 'Ready to work offline.'}
      </span>
      {needRefresh ? (
        <>
          {/* true reloads the page once the new worker takes over */}
          <button
            type="button"
            className="btn btn--primary toast__btn"
            onClick={() => updateServiceWorker(true)}
          >
            Reload
          </button>
          <button type="button" className="btn toast__btn" onClick={() => setNeedRefresh(false)}>
            Later
          </button>
        </>
      ) : (
        <button type="button" className="btn toast__btn" onClick={() => setOfflineReady(false)}>
          Dismiss
        </button>
      )}
    </div>
  )
}
