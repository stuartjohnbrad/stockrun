import { useEffect, useRef } from 'react'

/* In-app confirmation instead of window.confirm(), which looks
 out of place on mobile and some browsers block it anyway.
 Built on the native <dialog>: showModal() traps keyboard focus,
 closes on Escape and dims the background for free */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  danger = true, // false for non-destructive confirms like ending a run
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null)

  useEffect(() => {
    ref.current.showModal()
  }, [])

  function handleClick(e) {
    /* only a click genuinely outside the card counts as a backdrop click;
     clicks on the dialog's own padding must not close it */
    const rect = ref.current.getBoundingClientRect()
    const outside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    if (outside) onCancel()
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onCancel={onCancel} // Escape key
      onClick={handleClick}
    >
      <h2>{title}</h2>
      <p>{message}</p>
      <div className="dialog__actions">
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className={danger ? 'btn btn--danger' : 'btn btn--primary'}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
