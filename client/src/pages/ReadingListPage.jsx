
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useReadingList } from '../context/ReadingListContext'
import { useAuth } from '../context/AuthContext'

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()
  const { token } = useAuth()
  const navigate = useNavigate()

  const [submittingBookId, setSubmittingBookId] = useState(null)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleBorrowRequest = async (book) => {
    if (!token) {
      navigate('/login', {
        state: { from: { pathname: '/reading-list' } },
      })
      return
    }

    setError(null)
    setSuccess(null)
    setSubmittingBookId(book.id)

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/borrow-requests`,
        { bookId: Number(book.id) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      setSuccess(`Borrow request submitted for "${book.title}".`)

      dispatch({
        type: 'REMOVE_BOOK',
        payload: book.id,
      })
    } catch (err) {
      const message = err.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join('. ')
          : message || 'Could not submit your borrowing request. Please try again.',
      )
    } finally {
      setSubmittingBookId(null)
    }
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Reading List</h1>

        {readingList.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch({ type: 'CLEAR_LIST' })}
            className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
          >
            Clear list
          </button>
        )}
      </div>

      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {success && (
        <p className="mb-4 rounded bg-green-50 p-3 text-sm text-green-800">
          {success}
        </p>
      )}

      {readingList.length === 0 ? (
        <p className="text-gray-600">
          Your reading list is empty.{' '}
          <Link to="/" className="text-blue-600 underline">
            Browse the catalog
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
          {readingList.map((b) => (
            <li
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div>
                <Link
                  to={`/books/${b.id}`}
                  className="font-semibold text-gray-900 hover:underline"
                >
                  {b.title}
                </Link>
                <p className="text-sm text-gray-600">by {b.author}</p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  disabled={submittingBookId !== null}
                  onClick={() => handleBorrowRequest(b)}
                  className="rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submittingBookId === b.id
                    ? 'Submitting...'
                    : 'Request to Borrow'}
                </button>

                <button
                  type="button"
                  disabled={submittingBookId !== null}
                  onClick={() =>
                    dispatch({ type: 'REMOVE_BOOK', payload: b.id })
                  }
                  className="text-sm text-red-700 hover:underline disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ReadingListPage
