import { Link } from 'react-router-dom'
import ReadingListButton from './ReadingListButton'

function BookCard({ book }) {
  const available = book.availableCopies > 0

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/books/${book.id}`} className="block">
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-48 w-full items-center justify-center bg-gray-100 text-gray-400">
            No cover
          </div>
        )}

        <div className="px-4 pt-4">
          <h2 className="text-lg font-semibold text-gray-900">{book.title}</h2>
          <p className="text-sm text-gray-600">by {book.author}</p>

          {book.genre && (
            <span className="mt-2 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-800">
              {book.genre.name}
            </span>
          )}

          <p className={`mt-2 text-sm ${available ? 'text-green-700' : 'text-red-700'}`}>
            {available
              ? `${book.availableCopies} of ${book.totalCopies} available`
              : 'All copies on loan'}
          </p>
        </div>
      </Link>

      <div className="px-4 pb-4">
        <ReadingListButton book={book} />
      </div>
    </div>
  )
}

export default BookCard