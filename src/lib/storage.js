/* Ask the browser to mark IndexedDB as persistent, making it far less
 likely to be wiped under storage pressure. Fire and forget: where the
 API is unsupported it simply does nothing */
export function persistStorage() {
  navigator.storage?.persist?.().catch(() => {})
}
