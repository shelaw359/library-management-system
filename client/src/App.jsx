import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ReadingListProvider } from './context/ReadingListContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import ReadingListPage from './pages/ReadingListPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SpaceBookingPage from './pages/SpaceBookingPage'

function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/book-space"
            element={
              <ProtectedRoute>
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ReadingListProvider>
    </AuthProvider>
  )
}

export default App