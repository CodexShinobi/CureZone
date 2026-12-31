export default function Loadable({ state, children }) {
  if (state.data) return children(state.data)
  if (state.error) return <p className="card p-8 text-center text-soft">{state.error} <button type="button" className="link" onClick={state.reload}>Try again</button></p>
  return <div className="grid gap-3" role="status" aria-label="Loading"><div className="skeleton h-24" /><div className="skeleton h-56" /></div>
}
