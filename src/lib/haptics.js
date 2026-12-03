/* A small vibration on success. Android only: iPhones ignore
 navigator.vibrate, so the call is harmless everywhere */
export function buzz(pattern = 50) {
  navigator.vibrate?.(pattern)
}
