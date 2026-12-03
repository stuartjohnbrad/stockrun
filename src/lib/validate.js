/* Shared input validation patterns, so the pattern text lives in one place */

// whole or two-decimal pounds; the browser rejects "abc" or "12,50" before submit
export const PRICE_PATTERN = '\\d+(\\.\\d{1,2})?'
