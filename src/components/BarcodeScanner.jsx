import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader } from '@zxing/browser'

/* Streams the rear camera and calls onScan with the first barcode it reads.
 zxing is used instead of the built-in BarcodeDetector because that API
 is missing in Safari and Firefox, so this works on every phone */
export default function BarcodeScanner({ onScan }) {
  const videoRef = useRef(null)
  // keep the callback in a ref so a re-render doesn't restart the camera
  const onScanRef = useRef(onScan)
  onScanRef.current = onScan
  const [error, setError] = useState(null)

  useEffect(() => {
    // camera APIs need HTTPS (or localhost), so check before asking at all
    if (!window.isSecureContext) {
      setError('secure')
      return
    }

    const reader = new BrowserMultiFormatReader()
    let stopped = false

    // decodeFromConstraints resolves to controls used to stop the stream
    const controlsPromise = reader
      .decodeFromConstraints(
        { video: { facingMode: 'environment' } }, // rear camera, not the selfie one
        videoRef.current,
        (result) => {
          if (result && !stopped) {
            stopped = true
            onScanRef.current(result.getText())
          }
        },
      )
      .catch((err) => {
        if (err?.name === 'NotAllowedError') setError('denied')
        else if (err?.name === 'NotFoundError') setError('nocamera')
        else setError('other')
      })

    // stopping on unmount turns the camera light straight back off
    return () => {
      stopped = true
      controlsPromise.then((controls) => controls?.stop()).catch(() => {})
    }
  }, [])

  if (error === 'secure') {
    return (
      <div className="empty-state">
        <p>
          The camera needs a secure connection. Open the HTTPS link (your
          Vercel deploy) on your phone to scan.
        </p>
      </div>
    )
  }

  if (error === 'denied') {
    return (
      <div className="empty-state">
        <p>
          Camera access is blocked. To re-enable it: tap the site settings
          icon in the address bar, allow the camera, then reload the page.
        </p>
      </div>
    )
  }

  if (error === 'nocamera') {
    return (
      <div className="empty-state">
        <p>No camera found on this device — type the barcode in below instead.</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="empty-state">
        <p>The camera couldn't be started — type the barcode in below instead.</p>
      </div>
    )
  }

  // muted + playsInline keep iOS Safari happy with autoplaying video
  return <video ref={videoRef} className="scanner" muted playsInline />
}
