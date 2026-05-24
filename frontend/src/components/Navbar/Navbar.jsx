import { Link } from 'react-router-dom';
import { Menu, Bell, Sparkles } from 'lucide-react';
import { Button } from '@/components/Common/ui/button';
import { useAuth } from '@/context/AuthContext';

/** Navbar — top bar for dashboard layout with mobile menu toggle */
export default function Navbar({ onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md px-4 md:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
        <Link to="/dashboard" className="hidden lg:flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          <span className="font-semibold">PrepAI</span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="text-muted">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2 pl-3 border-l border-border">
          <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-sm font-semibold">
            {user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <span className="hidden sm:block text-sm text-muted truncate max-w-[140px]">
            {user?.email}
          </span>
        </div>
      </div>
    </header>
  );
}
