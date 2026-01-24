import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './modules/auth/AuthContext';
import { PropertyProvider } from './modules/property/PropertyContext';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './modules/auth/Login';
import Dashboard from './modules/dashboard/Dashboard';
import PropertyList from './modules/property/PropertyList';
import PropertyDetail from './modules/property/PropertyDetail';
import PropertyForm from './modules/property/PropertyForm';
import Analytics from './modules/analytics/Analytics';
import UserManagement from './modules/users/UserManagement';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <PropertyProvider>
        <Router>
          <div className="app">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout>
                    <Navigate to="/dashboard" replace />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/properties" element={
                <ProtectedRoute>
                  <Layout>
                    <PropertyList />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/properties/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <PropertyDetail />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/properties/new" element={
                <ProtectedRoute adminOnly>
                  <Layout>
                    <PropertyForm />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/properties/edit/:id" element={
                <ProtectedRoute adminOnly>
                  <Layout>
                    <PropertyForm />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute adminOnly>
                  <Layout>
                    <UserManagement />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute adminOnly>
                  <Layout>
                    <Analytics />
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </Router>
      </PropertyProvider>
    </AuthProvider>
  );
}

export default App;