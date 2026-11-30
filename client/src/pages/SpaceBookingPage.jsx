import { useState } from 'react'

// Hardcoded for now. Next week this list will come from the backend.
const SPACES = [
  { id: 1, name: 'Room A (4 seats)' },
  { id: 2, name: 'Room B (6 seats)' },
  { id: 3, name: 'Quiet Study Pod (1 seat)' },
  { id: 4, name: 'Group Hall (12 seats)' },
]

const EMPTY_FORM = { spaceId: '', date: '', startTime: '', endTime: '' }

// Today's date as YYYY-MM-DD in the user's own time zone
function todayString() {
  return new Date().toLocaleDateString('en-CA')
}

function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState(null)
  const [submitted, setSubmitted] = useState(null)

  // One handler for every field: the input's name tells us which key to update
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault() // stop the browser's full-page reload
    setSubmitted(null)

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setError('Please fill in every field.')
      return
    }
    if (form.date < todayString()) {
      setError('The date cannot be in the past.')
      return
    }
    // "HH:MM" strings compare correctly as text
    if (form.endTime <= form.startTime) {
      setError('The end time must be after the start time.')
      return
    }

    // Next week this is where the request to your API goes, for example:
    // axios.post(`${import.meta.env.VITE_API_URL}/bookings`, payload, {
    //   headers: { Authorization: `Bearer ${token}` },
    // })
    const payload = { ...form, spaceId: Number(form.spaceId) }
    setSubmitted(payload)
    setForm(EMPTY_FORM) // reset the form after a successful submission
  }

  const spaceName = (id) => SPACES.find((s) => s.id === id)?.name

  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-3xl font-bold">Book a Study Space</h1>

      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-800">{error}</p>
      )}

      {submitted && (
        <div className="mb-4 rounded bg-green-50 p-3 text-sm text-green-800">
          <p className="font-medium">Booking request ready</p>
          <p>
            {spaceName(submitted.spaceId)} on {submitted.date}, {submitted.startTime} to{' '}
            {submitted.endTime}.
          </p>
          <p className="mt-1 text-xs">
            It has not been sent yet. The booking backend arrives next week.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="spaceId" className="mb-1 block text-sm font-medium">
            Study space
          </label>
          <select
            id="spaceId"
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="">Select a study space</option>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="date" className="mb-1 block text-sm font-medium">
            Date
          </label>
          <input
            id="date"
            name="date"
            type="date"
            min={todayString()}
            value={form.date}
            onChange={handleChange}
            className="w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="startTime" className="mb-1 block text-sm font-medium">
              Start time
            </label>
            <input
              id="startTime"
              name="startTime"
              type="time"
              value={form.startTime}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="endTime" className="mb-1 block text-sm font-medium">
              End time
            </label>
            <input
              id="endTime"
              name="endTime"
              type="time"
              value={form.endTime}
              onChange={handleChange}
              className="w-full rounded border border-gray-300 px-3 py-2"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700"
        >
          Request Booking
        </button>
      </form>
    </div>
  )
}

export default SpaceBookingPage