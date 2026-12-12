import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFound() {
  return (
    <div className="sec sec--cream">
      <div className="page section">
        <h1 className="page-heading">404 - page not found</h1>
        <p className="page-sub">That page does not exist, or it was moved.</p>
        <Link to="/">
          <Button variant="primary" arrow>Back to home</Button>
        </Link>
      </div>
    </div>
  )
}
