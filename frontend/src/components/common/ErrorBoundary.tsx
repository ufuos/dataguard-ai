import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Props { 
  children: ReactNode; 
  fallback?: ReactNode; 
  onError?: (error: Error, errorInfo: ErrorInfo) => void; 
}

interface State { 
  hasError: boolean; 
  error: Error | null; 
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): State { 
    return { hasError: true, error }; 
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) { 
    console.error('OmniMemory ErrorBoundary Caught Vector Anomaly:', error, errorInfo); 
    this.props.onError?.(error, errorInfo); 
  }

  private handleReset = () => { 
    this.setState({ hasError: false, error: null }); 
  };

  private handleReload = () => { 
    window.location.reload(); 
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background selection:bg-primary/20">
          <Card variant="glass" className="max-w-md w-full border-destructive/20 shadow-lg shadow-destructive/5">
            <CardContent className="pt-6 text-center">
              {/* OmniMemory AI Themed Icon Stack */}
              <div className="relative w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
                <BrainCircuit className="w-8 h-8 text-destructive/40 absolute" />
                <AlertTriangle className="w-5 h-5 text-destructive relative top-1" />
              </div>
              
              <h2 className="text-xl font-semibold tracking-tight font-sans mb-2">
                Memory Synapse Disrupted
              </h2>
              
              <p className="text-muted-foreground text-sm mb-4 balance">
                OmniMemory encountered a context fragmentation or vector indexing error. The active memory stream could not be safely recalled.
              </p>

              {this.state.error?.message && (
                <div className="mb-6 p-2.5 rounded bg-muted/50 border border-border/50 text-left text-xs font-mono max-h-24 overflow-y-auto text-muted-foreground break-all">
                  <span className="text-destructive font-semibold">Error:</span> {this.state.error.message}
                </div>
              )}
              
              <div className="flex gap-3 justify-center">
                <Button 
                  variant="outline" 
                  onClick={this.handleReset}
                  className="hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 transition-colors"
                >
                  Reset Stream
                </Button>
                <Button 
                  variant="default" 
                  onClick={this.handleReload} 
                  className="gap-2"
                >
                  <RefreshCw className="w-4 h-4 animate-spin-slow" />
                  Re-index Context
                </Button>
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