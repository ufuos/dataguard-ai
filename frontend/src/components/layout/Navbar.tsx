import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Bell, Search, LogOut, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/state/store';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/utils/constants';
import { getInitials } from '@/utils/helpers';
import { cn } from '@/lib/utils';
import logoSvg from '@/assets/logo.svg';

export const Navbar: React.FC<{ className?: string }> = ({ className }) => {
  const { user, toggleSidebar } = useStore();
  const { logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  return (
    <header className={cn('sticky top-0 z-40 h-16 border-b border-border bg-background/80 backdrop-blur-xl', className)}>
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="lg:hidden"><Menu className="w-5 h-5" /></Button>
          <Link to={ROUTES.HOME} className="flex items-center gap-2"><img src={logoSvg} alt="WealthWise" className="h-8 w-auto" /></Link>
        </div>
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Search agents, insights..." className="w-full h-10 pl-10 pr-4 rounded-lg bg-secondary border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative"><Bell className="w-5 h-5" /><span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" /></Button>
          {user ? (
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-secondary transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-gold-light flex items-center justify-center text-sm font-semibold text-primary-foreground">{getInitials(user.name)}</div>
                <span className="hidden sm:block text-sm font-medium">{user.name}</span>
              </button>
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-card border border-border shadow-lg z-50 overflow-hidden animate-fade-in">
                    <div className="p-3 border-b border-border"><p className="font-medium">{user.name}</p><p className="text-sm text-muted-foreground">{user.email}</p></div>
                    <div className="p-1">
                      <Link to={ROUTES.PROFILE} className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-secondary" onClick={() => setShowUserMenu(false)}><User className="w-4 h-4" />Profile</Link>
                      <Link to={ROUTES.SETTINGS} className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-secondary" onClick={() => setShowUserMenu(false)}><Settings className="w-4 h-4" />Settings</Link>
                      <button onClick={() => { setShowUserMenu(false); logout(); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-destructive/10 text-destructive"><LogOut className="w-4 h-4" />Log out</button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (<Link to={ROUTES.LOGIN}><Button variant="gold" size="sm">Sign In</Button></Link>)}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
