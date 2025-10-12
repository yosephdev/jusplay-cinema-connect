import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Search, Home, Shield } from "lucide-react";

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  const handleSignOut = async () => {
    await logout();
    navigate('/'); // Go to home after sign out
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <h1 
              className="text-2xl font-bold cursor-pointer hover:text-primary transition-colors"
              onClick={() => navigate('/')}
            >
              Jusplay
            </h1>
            
            <div className="hidden md:flex items-center gap-4">
              <Button 
                variant={isActive('/') ? "default" : "ghost"} 
                size="sm"
                onClick={() => navigate('/')}
                className="flex items-center gap-2"
              >
                <Home className="h-4 w-4" />
                Home
              </Button>
              
              <Button 
                variant={isActive('/search') ? "default" : "ghost"} 
                size="sm"
                onClick={() => navigate('/search')}
                className="flex items-center gap-2"
              >
                <Search className="h-4 w-4" />
                Search
              </Button>

              {/* Admin link - for demo purposes, show to all users */}
              {user && (
                <Button 
                  variant={isActive('/admin') ? "default" : "ghost"} 
                  size="sm"
                  onClick={() => { console.log("Admin nav clicked!"); navigate('/admin'); }}
                  className="flex items-center gap-2"
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </Button>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Mobile menu - Search button */}
            <div className="md:hidden">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/search')}
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
            {user ? (
              <Button variant="ghost" onClick={handleSignOut}>
                Sign Out
              </Button>
            ) : (
              <Button variant="default" onClick={() => navigate('/auth')}>
                Sign Up / Login
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;