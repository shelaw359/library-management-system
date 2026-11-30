import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard'

function BookGrid({ genreId = '', search = '' }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // If the filters change while a request is in flight, ignore the old answer
    let ignore = false

    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books`, {
        // Empty values become undefined, so axios leaves them out of the URL
        params: {
          genreId: genreId || undefined,
          search: search || undefined,
        },
      })
      .then((res) => {
        // Your API returns { data: [...], meta: {...} }
        if (!ignore) setBooks(res.data.data)
      })
      .catch(() => {
        if (!ignore) setError('Could not load books. Please try again.')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [genreId, search])

  if (loading) return <p className="text-gray-600">Loading books...</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (books.length === 0) return <p className="text-gray-600">No books found.</p>

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((b) => (
        <BookCard key={b.id} book={b} />
      ))}
    </div>
  )
}

export default BookGrid