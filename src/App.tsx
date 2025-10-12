import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Loader } from "@/components/ui/loader";
import { Toaster } from "@/components/ui/toaster";

// Lazy load pages for better performance
const Index = lazy(() => import("./pages/Index"));
const AuthPage = lazy(() => import("./pages/Auth"));
const MovieDetail = lazy(() => import("./pages/MovieDetail"));
const TVDetail = lazy(() => import("./pages/TVDetail"));
const Search = lazy(() => import("./pages/Search"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const SubscriptionPlans = lazy(() => import("./pages/SubscriptionPlans")); 
const Downloads = lazy(() => import("./pages/Downloads"));
const Profile = lazy(() => import("./pages/Profile"));

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  console.log('ProtectedRoute: loading:', loading, 'user:', user);

  if (loading) {
    console.log('ProtectedRoute: Route loading');
    return <Loader />;
  }

  if (!user) {
    console.log('ProtectedRoute: No user, redirecting to /auth');
    return <Navigate to="/auth" replace />;
  }
  console.log('ProtectedRoute: User exists, rendering children');
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <Suspense fallback={<Loader />}>
        <Routes>
          {/* Public routes */}
          <Route path="/auth" element={<AuthPage />} />
          
          {/* Protected routes */}
          <Route path="/" element={<Index />} />
          <Route path="/movie/:id" element={
            <ProtectedRoute>
              <MovieDetail />
            </ProtectedRoute>
          } />
          <Route path="/tv/:id" element={
            <ProtectedRoute>
              <TVDetail />
            </ProtectedRoute>
          } />
          <Route path="/search" element={<Search />} />
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/plans" element={
            <ProtectedRoute>
              <SubscriptionPlans />
            </ProtectedRoute>
          } />
          <Route path="/downloads" element={
            <ProtectedRoute>
              <Downloads />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
        </Routes>
      </Suspense>
      <Toaster />
    </Router>
  );
}

export default App;