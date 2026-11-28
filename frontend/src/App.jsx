import { Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home/Home';
import RotaPrivada from './components/RotaPrivada';
import Login from './pages/Login/Login';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RotaPrivada><Home /></RotaPrivada>} />
      <Route path="/dashboard" element={<RotaPrivada><Home /></RotaPrivada>} />
      <Route path="/registrar" element={<Navigate to="/login" replace />} />
      <Route path="/usuarios" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
