import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useReadingList } from '../context/ReadingListContext'

function Navbar() {
  const { readingList } = useReadingList()
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
      <Link to="/" className="text-lg font-bold text-gray-900">
        Library
      </Link>

      <div className="flex items-center gap-4 text-sm font-medium">
        <Link to="/reading-list" className="text-blue-700 hover:underline">
          Reading list ({readingList.length})
        </Link>

        <Link to="/book-space" className="text-gray-700 hover:underline">
          Book a space
        </Link>

        {token ? (
          <button
            type="button"
            onClick={handleLogout}
            className="text-gray-700 hover:underline"
          >
            Log out
          </button>
        ) : (
          <>
            <Link to="/login" className="text-gray-700 hover:underline">
              Log in
            </Link>
            <Link to="/register" className="text-gray-700 hover:underline">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar