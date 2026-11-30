
import BookGrid from '../components/BookGrid'

function HomePage() {
  return (
    <div className="p-6">
      <h1 className="mb-4 text-3xl font-bold">
        Library Catalog
      </h1>

      <BookGrid />
    </div>
  )
}

export default HomePage
