
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'

function BookDetail() {
  const { id } = useParams()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignore = false

    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`)
      .then((res) => {
        if (!ignore) setBook(res.data)
      })
      .catch(() => {
        if (!ignore) setError('Could not load book details.')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [id])

  if (loading) {
    return <p className="p-6">Loading book details...</p>
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>
  }

  if (!book) {
    return <p className="p-6">Book not found.</p>
  }

  return (
    <div className="p-6">
      <Link to="/" className="mb-6 inline-block text-blue-600 underline">
        Back to catalog
      </Link>

      <div className="mt-4 max-w-2xl rounded-lg border p-6">
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            className="mb-4 h-64 w-full rounded object-contain"
          />
        ) : (
          <div className="mb-4 flex h-64 items-center justify-center bg-gray-100 text-gray-500">
            No cover available
          </div>
        )}

        <h1 className="mb-3 text-3xl font-bold">{book.title}</h1>

        <p className="mb-2">
          <strong>Author:</strong> {book.author}
        </p>

        <p className="mb-2">
          <strong>ISBN:</strong> {book.isbn}
        </p>

        <p className="mb-2">
          <strong>Genre:</strong> {book.genre?.name || 'Not specified'}
        </p>

        <p className="mb-2">
          <strong>Description:</strong> {book.description || 'No description available'}
        </p>

        <p className="mb-2">
          <strong>Total copies:</strong> {book.totalCopies}
        </p>

        <p className="mb-2">
          <strong>Available copies:</strong> {book.availableCopies}
        </p>

        <p>
          <strong>Availability:</strong>{' '}
          {book.availableCopies > 0 ? 'Available' : 'Currently unavailable'}
        </p>
      </div>
    </div>
  )
}

export default BookDetail
