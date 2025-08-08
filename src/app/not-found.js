export default function NotFoundPage (props) {
  return (
    <div
      style={{
        fontSize: 'larger',
        textAlign: 'center',
        padding: '4rem 0',
        background: '#0f172a',
        color: 'white',
        minHeight: '100vh'
      }}
    >
      <div style={{ fontWeight: '900' }}>404</div>
      <div>This page does not exist</div>
    </div>
  )
}
