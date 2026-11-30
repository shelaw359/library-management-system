
import { useState } from 'react'
import BookGrid from '../components/BookGrid'
import SearchBar from '../components/SearchBar'
import { useEffect } from 'react'
import axios from 'axios'

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/genres`)
      .then((res) => {
        setGenres(res.data)
      })
      .catch((error) => {
        console.error('Could not load genres:', error)
      })
  }, [])

  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-bold">
        Library Catalog
      </h1>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SearchBar onSearch={setSearch} />

        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          className="rounded-lg border p-3"
        >
          <option value="">All Genres</option>

          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} />
    </div>
  )
}

export default HomePage
