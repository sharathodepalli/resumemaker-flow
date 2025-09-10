import config from '../config/config';

/**
 * Production-ready logger utility
 * Provides different log levels and can be configured for different environments
 */

const LogLevel = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

class Logger {
  constructor() {
    this.logLevel = config.isDevelopment ? LogLevel.DEBUG : LogLevel.WARN;
    this.enableConsoleLogging = config.features.enableDebugLogs;
  }

  /**
   * Format log message with timestamp and context
   */
  formatMessage(level, message, context = {}) {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      version: config.version,
      env: config.env,
      userAgent: navigator.userAgent,
      url: window.location.href,
    };
  }

  /**
   * Send logs to external service (in production)
   */
  async sendToLogService(logData) {
    if (!config.isProduction) return;

    try {
      // Replace with your logging service endpoint
      // await fetch('/api/logs', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(logData),
      // });
      
      // For now, just store in sessionStorage for debugging
      const logs = JSON.parse(sessionStorage.getItem('app-logs') || '[]');
      logs.push(logData);
      
      // Keep only last 100 logs
      if (logs.length > 100) {
        logs.splice(0, logs.length - 100);
      }
      
      sessionStorage.setItem('app-logs', JSON.stringify(logs));
    } catch (error) {
      // Fail silently - we don't want logging to break the app
      console.error('Failed to send log:', error);
    }
  }

  /**
   * Log error messages
   */
  error(message, context = {}) {
    if (this.logLevel < LogLevel.ERROR) return;

    const logData = this.formatMessage('ERROR', message, context);
    
    if (this.enableConsoleLogging) {
      console.error(`[ERROR] ${message}`, context);
    }

    this.sendToLogService(logData);
  }

  /**
   * Log warning messages
   */
  warn(message, context = {}) {
    if (this.logLevel < LogLevel.WARN) return;

    const logData = this.formatMessage('WARN', message, context);
    
    if (this.enableConsoleLogging) {
      console.warn(`[WARN] ${message}`, context);
    }

    this.sendToLogService(logData);
  }

  /**
   * Log info messages
   */
  info(message, context = {}) {
    if (this.logLevel < LogLevel.INFO) return;

    const logData = this.formatMessage('INFO', message, context);
    
    if (this.enableConsoleLogging) {
      console.info(`[INFO] ${message}`, context);
    }

    this.sendToLogService(logData);
  }

  /**
   * Log debug messages
   */
  debug(message, context = {}) {
    if (this.logLevel < LogLevel.DEBUG) return;

    const logData = this.formatMessage('DEBUG', message, context);
    
    if (this.enableConsoleLogging) {
      console.debug(`[DEBUG] ${message}`, context);
    }

    this.sendToLogService(logData);
  }

  /**
   * Log API requests
   */
  logApiRequest(method, url, payload = null) {
    this.info('API Request', {
      method,
      url,
      payload: payload ? (typeof payload === 'string' ? payload.substring(0, 200) : JSON.stringify(payload).substring(0, 200)) : null,
    });
  }

  /**
   * Log API responses
   */
  logApiResponse(method, url, status, responseTime, data = null) {
    const level = status >= 400 ? 'error' : 'info';
    this[level]('API Response', {
      method,
      url,
      status,
      responseTime,
      hasData: !!data,
    });
  }

  /**
   * Log user interactions
   */
  logUserAction(action, details = {}) {
    this.info('User Action', {
      action,
      ...details,
    });
  }

  /**
   * Log performance metrics
   */
  logPerformance(metric, value, context = {}) {
    this.info('Performance', {
      metric,
      value,
      ...context,
    });
  }

  /**
   * Get stored logs (for debugging)
   */
  getLogs() {
    try {
      return JSON.parse(sessionStorage.getItem('app-logs') || '[]');
    } catch (error) {
      return [];
    }
  }

  /**
   * Clear stored logs
   */
  clearLogs() {
    sessionStorage.removeItem('app-logs');
  }
}

// Create singleton instance
const logger = new Logger();

export default logger;