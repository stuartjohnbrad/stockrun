/* Shares a run summary through the Web Share API where it exists
 (phones), and copies it to the clipboard everywhere else */

export async function shareRun(summary) {
  if (navigator.share) {
    try {
      await navigator.share({ title: 'StockRun', text: summary })
      return 'shared'
    } catch (err) {
      // backing out of the share sheet is not an error worth reporting
      if (err?.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(summary)
    return 'copied'
  } catch {
    return 'failed'
  }
}
