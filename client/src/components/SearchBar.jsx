
import { useEffect, useState } from 'react'

function SearchBar({ onSearch }) {
  const [search, setSearch] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(search)
    }, 500)

    return () => {
      clearTimeout(timer)
    }
  }, [search, onSearch])

  return (
    <input
      type="text"
      placeholder="Search books by title or author..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="w-full rounded-lg border p-3"
    />
  )
}

export default SearchBar
