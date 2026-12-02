/* Coloured badge for the three item states.
 The colours live in CSS so the badge always matches the theme */
export default function StatusBadge({ status }) {
  return <span className={`badge badge--${status}`}>{status}</span>
}
