import { useEffect, useState } from 'react'

/* Turns a photo into a URL an <img> can use, and revokes it afterwards so
 the browser can free the memory. Stored photos are ArrayBuffer bytes (see
 useItems.js); a freshly taken photo is still a Blob, so both are accepted */
export function useObjectUrl(photo) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    if (!photo) return setUrl(null)
    const blob = photo instanceof Blob ? photo : new Blob([photo], { type: 'image/jpeg' })
    setUrl(URL.createObjectURL(blob))
  }, [photo])

  /* revoking the previous URL is a separate effect, so the cleanup runs
   after the re-render that swapped the src: the old URL is never on
   screen when revoked */
  useEffect(() => () => url && URL.revokeObjectURL(url), [url])

  return url
}
