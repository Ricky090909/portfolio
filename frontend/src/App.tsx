import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Navbar } from './components/layout/Navbar'
import { DemoPage } from './components/demo/DemoPage'
import { AuthProvider } from './contexts/AuthContext'
import { Home } from './pages/Home'

function DemoLayout() {
  return (
    <>
      <Navbar />
      <DemoPage />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/demo" element={<DemoLayout />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
