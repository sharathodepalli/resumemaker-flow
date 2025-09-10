#!/bin/sh

# Docker entrypoint script to handle environment variable substitution
# This allows dynamic configuration without rebuilding the Docker image

# Function to substitute environment variables in JavaScript files
substitute_env_vars() {
    # Find the main JS file (it has a hash in production builds)
    MAIN_JS_FILE=$(find /usr/share/nginx/html/static/js -name "main.*.js" | head -n 1)
    
    if [ -n "$MAIN_JS_FILE" ]; then
        echo "Substituting environment variables in $MAIN_JS_FILE"
        
        # Replace placeholder environment variables with actual values
        # This is a simple approach - in production, consider more sophisticated methods
        
        if [ -n "$REACT_APP_N8N_WEBHOOK_URL" ]; then
            sed -i "s|__REACT_APP_N8N_WEBHOOK_URL__|$REACT_APP_N8N_WEBHOOK_URL|g" "$MAIN_JS_FILE"
        fi
        
        if [ -n "$REACT_APP_API_BASE_URL" ]; then
            sed -i "s|__REACT_APP_API_BASE_URL__|$REACT_APP_API_BASE_URL|g" "$MAIN_JS_FILE"
        fi
        
        if [ -n "$REACT_APP_ENV" ]; then
            sed -i "s|__REACT_APP_ENV__|$REACT_APP_ENV|g" "$MAIN_JS_FILE"
        fi
        
        echo "Environment variable substitution completed"
    else
        echo "Warning: Main JS file not found for environment variable substitution"
    fi
}

# Create environment configuration file that can be loaded by the app
create_env_config() {
    cat > /usr/share/nginx/html/env-config.js << EOF
window.__ENV__ = {
  REACT_APP_ENV: "${REACT_APP_ENV:-production}",
  REACT_APP_VERSION: "${REACT_APP_VERSION:-1.0.0}",
  REACT_APP_N8N_WEBHOOK_URL: "${REACT_APP_N8N_WEBHOOK_URL:-}",
  REACT_APP_API_BASE_URL: "${REACT_APP_API_BASE_URL:-}",
  REACT_APP_API_TIMEOUT: "${REACT_APP_API_TIMEOUT:-30000}",
  REACT_APP_ENABLE_ANALYTICS: "${REACT_APP_ENABLE_ANALYTICS:-true}",
  REACT_APP_ENABLE_DEBUG_LOGS: "${REACT_APP_ENABLE_DEBUG_LOGS:-false}",
  REACT_APP_ENABLE_PARTICLES: "${REACT_APP_ENABLE_PARTICLES:-true}",
  REACT_APP_MAX_FILE_SIZE: "${REACT_APP_MAX_FILE_SIZE:-10485760}",
  REACT_APP_ALLOWED_FILE_TYPES: "${REACT_APP_ALLOWED_FILE_TYPES:-.pdf,.doc,.docx,.txt}"
};
EOF
    echo "Environment configuration file created"
}

# Print startup information
echo "===================="
echo "Resume Maker Starting"
echo "Environment: ${REACT_APP_ENV:-production}"
echo "Version: ${REACT_APP_VERSION:-1.0.0}"
echo "===================="

# Create environment configuration
create_env_config

# Note: substitute_env_vars is commented out as it requires the build to use placeholders
# substitute_env_vars

# Execute the main command (nginx)
exec "$@"