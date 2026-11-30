import { Link, useParams } from 'react-router-dom'

function BookDetail() {
  const { id } = useParams()

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Book {id}</h1>
      <Link to="/" className="text-blue-600 underline">
        Back to catalog
      </Link>
    </div>
  )
}

export default BookDetail