import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()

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
            <li key={b.id} className="flex items-center justify-between p-4">
              <div>
                <Link
                  to={`/books/${b.id}`}
                  className="font-semibold text-gray-900 hover:underline"
                >
                  {b.title}
                </Link>
                <p className="text-sm text-gray-600">by {b.author}</p>
              </div>
              <button
                type="button"
                onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: b.id })}
                className="text-sm text-red-700 hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ReadingListPage