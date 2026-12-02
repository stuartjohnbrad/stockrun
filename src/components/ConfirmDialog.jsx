import { useEffect, useRef } from 'react'

/* In-app confirmation instead of window.confirm(), which looks
 out of place on mobile and some browsers block it anyway.
 Built on the native <dialog>: showModal() traps keyboard focus,
 closes on Escape and dims the background for free */
export default function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  const ref = useRef(null)

  useEffect(() => {
    ref.current.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onCancel={onCancel} // Escape key
      onClick={(e) => {
        // clicks on the backdrop register as clicks on the dialog element itself
        if (e.target === ref.current) onCancel()
      }}
    >
      <h2>{title}</h2>
      <p>{message}</p>
      <div className="dialog__actions">
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
        {/* autoFocus puts keyboard users straight on the destructive action's neighbour */}
        <button type="button" className="btn btn--danger" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </dialog>
  )
}
