import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Props { children: ReactNode; fallback?: ReactNode; onError?: (error: Error, errorInfo: ErrorInfo) => void; }
interface State { hasError: boolean; error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };
  public static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) { console.error('ErrorBoundary:', error, errorInfo); this.props.onError?.(error, errorInfo); }
  private handleReset = () => { this.setState({ hasError: false, error: null }); };
  private handleReload = () => { window.location.reload(); };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
          <Card variant="glass" className="max-w-md w-full">
            <CardContent className="pt-6 text-center">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-xl font-semibold font-serif mb-2">Something went wrong</h2>
              <p className="text-muted-foreground text-sm mb-6">We encountered an unexpected error.</p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={this.handleReset}>Try Again</Button>
                <Button variant="default" onClick={this.handleReload} leftIcon={<RefreshCw className="w-4 h-4" />}>Refresh</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
