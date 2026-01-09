import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import WorkspacePage from './pages/WorkspacePage';

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/workspace" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/workspace" replace /> : <Register />}
        />
        <Route
          path="/workspace"
          element={isAuthenticated ? <WorkspacePage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/workspace/:workspaceId"
          element={isAuthenticated ? <WorkspacePage /> : <Navigate to="/login" replace />}
        />
        <Route path="/" element={<Navigate to={isAuthenticated ? "/workspace" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

