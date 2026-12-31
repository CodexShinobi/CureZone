import Loadable from '../components/Loadable'
import useLoad from '../lib/useLoad'

export default function Messages() {
  const list = useLoad('/admin/messages')
  return (
    <>
      <h1 className="mb-6 text-3xl">Messages</h1>
      <Loadable state={list}>
        {({ messages }) => !messages.length ? <p className="card p-10 text-center text-soft">Messages from the contact page show up here.</p> : (
          <ul className="card max-w-3xl divide-y divide-line">
            {messages.map((m) => (
              <li key={m._id} className="p-5">
                <p className="flex flex-wrap items-baseline gap-x-3"><span className="font-semibold">{m.name}</span><a className="link text-sm" href={`mailto:${m.email}`}>{m.email}</a><time className="ml-auto text-sm text-soft">{new Date(m.date).toLocaleString()}</time></p>
                <p className="mt-2 break-words whitespace-pre-wrap">{m.message}</p>
              </li>
            ))}
          </ul>
        )}
      </Loadable>
    </>
  )
}
