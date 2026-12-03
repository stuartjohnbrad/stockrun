/* Promise wrapper around the browser's one-shot geolocation API.
 Used when a run starts and when an item is added during a run.
 High accuracy with a 10 s timeout and a 60 s cache, so a quick
 run of back-to-back scans does not ask the GPS chip every time */
import { useState } from 'react'

export function useGeolocation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // resolves to { lat, lng, accuracy } or null when anything goes wrong
  function getPosition() {
    setLoading(true)
    setError(null)

    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        setLoading(false)
        setError('Location is not supported on this device.')
        resolve(null)
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLoading(false)
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            // metres; stored because indoor GPS accuracy can be poor
            accuracy: position.coords.accuracy,
          })
        },
        (err) => {
          setLoading(false)
          setError(
            err.code === err.PERMISSION_DENIED
              ? 'Location permission is blocked. Items will save without a location — re-enable it in site settings to record stops.'
              : 'Could not get your location. The item will save without it.',
          )
          // resolve rather than reject: an item must still save without a location
          resolve(null)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      )
    })
  }

  return { getPosition, loading, error }
}
