import { useReadingList } from '../context/ReadingListContext'

function ReadingListButton({ book }) {
  const { readingList, dispatch } = useReadingList()
  const inList = readingList.some((b) => b.id === book.id)

  const handleClick = () => {
    if (inList) {
      dispatch({ type: 'REMOVE_BOOK', payload: book.id })
    } else {
      // Save only what the reading list needs, so localStorage stays small
      dispatch({
        type: 'ADD_BOOK',
        payload: {
          id: book.id,
          title: book.title,
          author: book.author,
          coverImage: book.coverImage ?? null,
          genre: book.genre ?? null,
        },
      })
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`mt-3 w-full rounded px-3 py-1.5 text-sm font-medium ${
        inList
          ? 'border border-gray-300 text-gray-700 hover:bg-gray-100'
          : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {inList ? 'Remove from reading list' : 'Add to reading list'}
    </button>
  )
}

export default ReadingListButton