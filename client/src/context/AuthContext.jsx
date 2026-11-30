import { createContext, useContext, useState } from 'react'

const TOKEN_KEY = 'token'

const AuthContext = createContext(null)

// Runs once, on first render: restore the saved token from localStorage
function loadToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(loadToken)

  const login = (newToken) => {
    try {
      localStorage.setItem(TOKEN_KEY, newToken)
    } catch {
      /* storage unavailable: the user stays logged in until the page reloads */
    }
    setToken(newToken)
  }

  const logout = () => {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* nothing to do */
    }
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}