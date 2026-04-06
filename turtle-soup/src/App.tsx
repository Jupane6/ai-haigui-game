import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Game from './pages/Game'
import Home from './pages/Home'
import Result from './pages/Result'
import Rules from './pages/Rules'
import Select from './pages/Select'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/select" element={<Select />} />
        <Route path="/game" element={<Game />} />
        <Route path="/result" element={<Result />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
