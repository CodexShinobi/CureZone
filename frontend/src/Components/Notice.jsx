export default function Notice({ title, children, action }) {
  return (
    <div className="card rise mx-auto grid max-w-xl justify-items-center gap-2 px-6 py-14 text-center">
      <h2 className="text-xl">{title}</h2>
      <p className="text-soft">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
