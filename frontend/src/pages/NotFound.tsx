import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFound = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="text-center space-y-6 animate-fade-in">
      <h1 className="text-8xl font-serif font-bold text-gradient-gold">404</h1>
      <h2 className="text-2xl font-semibold">Page Not Found</h2>
      <p className="text-muted-foreground max-w-md">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/"><Button variant="gold" leftIcon={<Home className="w-4 h-4" />}>Back to Home</Button></Link>
    </div>
  </div>
);

export default NotFound;
