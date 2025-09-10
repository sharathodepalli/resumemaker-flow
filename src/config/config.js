/**
 * Application Configuration
 * Centralized configuration management for all environments
 */

// Environment detection
const isDevelopment = process.env.NODE_ENV === 'development';
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

// Helper function to get required environment variable
const getRequiredEnvVar = (name, defaultValue = null) => {
  const value = process.env[name];
  if (!value && defaultValue === null) {
    console.warn(`Environment variable ${name} is not set`);
  }
  return value || defaultValue;
};

// Application configuration
const config = {
  // Environment
  env: getRequiredEnvVar('REACT_APP_ENV', 'development'),
  version: getRequiredEnvVar('REACT_APP_VERSION', '1.0.0'),
  isDevelopment,
  isProduction,
  isTest,

  // API Configuration
  api: {
    baseUrl: getRequiredEnvVar('REACT_APP_API_BASE_URL', 'http://localhost:5678'),
    webhookUrl: getRequiredEnvVar(
      'REACT_APP_N8N_WEBHOOK_URL',
      'https://your-n8n-domain.com/webhook-test/9c053c9f-31e1-486f-ac98-64b1da8e2b2a'
    ),
    timeout: parseInt(getRequiredEnvVar('REACT_APP_API_TIMEOUT', '30000'), 10),
  },

  // Feature Flags
  features: {
    enableAnalytics: getRequiredEnvVar('REACT_APP_ENABLE_ANALYTICS', 'false') === 'true',
    enableDebugLogs: getRequiredEnvVar('REACT_APP_ENABLE_DEBUG_LOGS', 'false') === 'true',
    enableParticles: getRequiredEnvVar('REACT_APP_ENABLE_PARTICLES', 'true') === 'true',
  },

  // File Upload Configuration
  upload: {
    maxFileSize: parseInt(getRequiredEnvVar('REACT_APP_MAX_FILE_SIZE', '10485760'), 10), // 10MB
    allowedFileTypes: getRequiredEnvVar('REACT_APP_ALLOWED_FILE_TYPES', '.pdf,.doc,.docx,.txt')
      .split(',')
      .map(type => type.trim()),
  },

  // UI Configuration
  ui: {
    title: 'ResumeCraft Pro',
    description: 'Transform your resume with precision. Upload your current resume and job description to receive a perfectly tailored document.',
  },
};

// Validation
const validateConfig = () => {
  const errors = [];

  // Validate required fields
  if (!config.api.webhookUrl) {
    errors.push('Webhook URL is required');
  }

  if (config.upload.maxFileSize <= 0) {
    errors.push('Max file size must be greater than 0');
  }

  if (config.upload.allowedFileTypes.length === 0) {
    errors.push('At least one file type must be allowed');
  }

  // Log errors in development
  if (errors.length > 0 && isDevelopment) {
    console.error('Configuration validation errors:', errors);
  }

  return errors.length === 0;
};

// Validate configuration on load
validateConfig();

// Export configuration
export default config;