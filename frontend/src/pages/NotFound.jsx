import Notice from '../Components/Notice'

export default function NotFound({ crashed = false }) {
  return (
    <div className="wrap py-16">
      <Notice title={crashed ? 'Something broke on this page' : 'Page not found'} action={<a href="/" className="btn-primary">Go to the home page</a>}>
        {crashed ? 'Reload the page, or start again from the home page.' : 'The address may be wrong, or the page may have moved.'}
      </Notice>
    </div>
  )
}
