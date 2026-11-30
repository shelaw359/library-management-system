import { createContext, useContext, useEffect, useReducer } from 'react'

const STORAGE_KEY = 'readingList'

const ReadingListContext = createContext(null)

// Every allowed change to the reading list lives here
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // Ignore duplicates
      if (state.some((b) => b.id === action.payload.id)) return state
      return [...state, action.payload]
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload)
    case 'CLEAR_LIST':
      return []
    default:
      return state
  }
}

// Runs once, on first render: restore the saved list from localStorage
function loadInitialList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, [], loadInitialList)

  // Save the list every time it changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList))
    } catch {
      /* storage unavailable: the list still works, it just won't persist */
    }
  }, [readingList])

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  )
}

// A small helper so components can write useReadingList() instead of useContext(...)
// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
  const context = useContext(ReadingListContext)
  if (!context) {
    throw new Error('useReadingList must be used inside <ReadingListProvider>')
  }
  return context
}