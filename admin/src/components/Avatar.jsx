export default function Avatar({ user, className = 'size-9' }) {
  if (user?.image) return <img src={user.image} alt="" className={`${className} rounded-full object-cover`} />
  return (
    <span aria-hidden="true" className={`${className} grid place-items-center rounded-full bg-sun font-semibold text-[#12163a]`}>
      {(user?.name || '?').trim()[0]?.toUpperCase()}
    </span>
  )
}
