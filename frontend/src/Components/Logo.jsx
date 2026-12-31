export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight ${className}`}>
      <img src="/favicon.svg" alt="" width="32" height="32" />
      CureZone
    </span>
  )
}
