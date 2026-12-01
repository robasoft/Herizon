import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { ArticlesPage } from './pages/ArticlesPage'
import { EventsPage } from './pages/EventsPage'
import { HomePage } from './pages/HomePage'
import { MentorshipPage } from './pages/MentorshipPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="articles" element={<ArticlesPage />} />
        <Route path="mentorship" element={<MentorshipPage />} />
      </Route>
    </Routes>
  )
}

export default App
