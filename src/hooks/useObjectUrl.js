import { useEffect, useState } from 'react'

/* Turns a stored Blob into a URL an <img> can use, and revokes it
 afterwards so the browser can free the memory */
export function useObjectUrl(blob) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    setUrl(blob ? URL.createObjectURL(blob) : null)
  }, [blob])

  /* revoking the previous URL is a separate effect, so the cleanup runs
   after the re-render that swapped the src: the old URL is never on
   screen when revoked. Safari on iOS breaks an <img> whose object URL
   is revoked while it is still displayed */
  useEffect(() => () => url && URL.revokeObjectURL(url), [url])

  return url
}
