
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AuthProvider } from './lib/AuthContext'
import { AdminRoute } from './components/AdminRoute'
import { Login } from './pages/Login'
import { Calculators } from './pages/Calculators'
import { StudioPlaylists } from './pages/StudioPlaylists'
import { Studio } from './pages/Studio'
import { StudioLectures } from './pages/StudioLectures'
import { StudioGASolutions } from './pages/StudioGASolutions'
import { StudioResourceManager } from './pages/StudioResourceManager'
import { StudioStudents } from './pages/StudioStudents'
import { StudioAnalytics } from './pages/StudioAnalytics'
import { StudioSubjects } from './pages/StudioSubjects'
import { StudioStore } from './pages/StudioStore'
import { Home } from './pages/Home'
import { About } from './pages/About'
import { Notes } from './pages/Notes'
import { PastPapers } from './pages/PastPapers'
import { Courses } from './pages/Courses'
import { Lectures } from './pages/Lectures'
import { GASolutions } from './pages/GASolutions'
import { Store } from './pages/Store'
import { Purchases } from './pages/Purchases'
import { NotFound } from './pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="lectures" element={<Lectures />} />
            <Route path="ga-solutions" element={<GASolutions />} />
            <Route path="calculators" element={<Calculators />} />
            <Route path="about" element={<About />} />
            <Route path="login" element={<Login />} />

            <Route path="notes" element={<Notes />} />
            <Route path="past-papers" element={<PastPapers />} />
            <Route path="courses" element={<Courses />} />
            <Route path="store" element={<Store />} />
            <Route path="purchases" element={<Purchases />} />

            <Route path="studio" element={<AdminRoute><Studio /></AdminRoute>} />
            <Route path="studio/playlists" element={<AdminRoute><StudioPlaylists /></AdminRoute>} />
            <Route path="studio/lectures" element={<AdminRoute><StudioLectures /></AdminRoute>} />
            <Route path="studio/ga-solutions" element={<AdminRoute><StudioGASolutions /></AdminRoute>} />
            <Route path="studio/subjects" element={<AdminRoute><StudioSubjects /></AdminRoute>} />
            <Route path="studio/notes" element={<AdminRoute><StudioResourceManager type="note" /></AdminRoute>} />
            <Route path="studio/past-papers" element={<AdminRoute><StudioResourceManager type="past_paper" /></AdminRoute>} />
            <Route path="studio/courses" element={<AdminRoute><StudioResourceManager type="course" /></AdminRoute>} />
            <Route path="studio/store" element={<AdminRoute><StudioStore /></AdminRoute>} />
            <Route path="studio/students" element={<AdminRoute><StudioStudents /></AdminRoute>} />
            <Route path="studio/analytics" element={<AdminRoute><StudioAnalytics /></AdminRoute>} />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
