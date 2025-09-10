import React from 'react';
import config from '../config/config';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Log error to console in development
    if (config.isDevelopment) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // In production, you could send this to an error reporting service
    if (config.isProduction && config.features.enableAnalytics) {
      this.logErrorToService(error, errorInfo);
    }
  }

  logErrorToService = (error, errorInfo) => {
    // Replace with your error reporting service (e.g., Sentry, LogRocket, etc.)
    try {
      const errorReport = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        version: config.version,
      };

      // Example: Send to your logging service
      console.log('Error report:', errorReport);
      
      // fetch('/api/errors', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(errorReport)
      // }).catch(() => {}); // Fail silently for error reporting
    } catch (loggingError) {
      // Fail silently - we don't want error reporting to cause more errors
      console.error('Error logging failed:', loggingError);
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary-container">
            <div className="error-boundary-content">
              <div className="error-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="#ef4444" strokeWidth="2"/>
                  <line x1="15" y1="9" x2="9" y2="15" stroke="#ef4444" strokeWidth="2"/>
                  <line x1="9" y1="9" x2="15" y2="15" stroke="#ef4444" strokeWidth="2"/>
                </svg>
              </div>
              <h1 className="error-title">Something went wrong</h1>
              <p className="error-description">
                We apologize for the inconvenience. The application encountered an unexpected error.
              </p>
              <div className="error-actions">
                <button 
                  className="error-button primary"
                  onClick={this.handleReload}
                >
                  Reload Page
                </button>
                <button 
                  className="error-button secondary"
                  onClick={() => window.location.href = '/'}
                >
                  Go Home
                </button>
              </div>
              
              {config.isDevelopment && this.state.errorInfo && (
                <details className="error-details">
                  <summary>Error Details (Development Only)</summary>
                  <pre className="error-stack">
                    {this.state.error && this.state.error.toString()}
                    <br />
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;