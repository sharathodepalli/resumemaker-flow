# 🚀 Resume Maker - Production Ready

A sophisticated, AI-powered resume builder with modern UI/UX, built with React and designed for production deployment.

## ✨ Features

- **🎨 Modern UI**: Glassmorphism effects, dark/light themes, particle animations
- **🔒 Production Ready**: Error boundaries, logging, security headers, Docker support
- **📱 Responsive**: Mobile-first design with adaptive layouts
- **♿ Accessible**: WCAG compliant with screen reader support
- **🌙 Dark Mode**: Persistent theme switching with localStorage
- **📊 Monitoring**: Built-in logging and error tracking
- **🐳 Docker**: Multi-stage builds with Nginx for optimal performance

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   N8N Webhook   │    │   File Storage  │
│   (React SPA)   │───▶│   Processing    │───▶│   & AI Model    │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Technical Specifications

### Design Requirements Met

- ✅ Full-screen light gray background (#F5F7FA)
- ✅ Centered card container (max-width: 480px, 90% width)
- ✅ White card with subtle drop shadow and 8px border radius
- ✅ Typography: 24px title, 14px subtitle with specified colors
- ✅ Form fields with proper styling and focus states
- ✅ Drag-and-drop upload area with visual feedback
- ✅ Form validation with inline error messages
- ✅ Submit button with loading spinner
- ✅ Success state with download link
- ✅ Responsive design for mobile devices

### File Upload Support

- PDF (.pdf)
- Microsoft Word (.doc, .docx)
- Text files (.txt)

### API Integration

- **Endpoint**: `http://localhost:5678/webhook-test/27cc75a6-e203-48ac-8a5c-236639f7a95f`
- **Method**: POST
- **Content-Type**: application/json
- **Payload**:
  ```json
  {
    "jobDescription": "string",
    "resumeFile": "base64_encoded_file"
  }
  ```

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone or download this project
2. Navigate to the project directory:

   ```bash
   cd ResumeMaker
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the mock server (for testing):

   ```bash
   npm run mock-server
   ```

5. In a new terminal, start the development server:

   ```bash
   npm start
   ```

6. Open your browser and navigate to `http://localhost:3000`

### Building for Production

To create a production build:

```bash
npm run build
```

The build files will be created in the `build` folder.

## Usage

1. **Enter Job Description**: Paste the full job description in the text area
2. **Upload Resume**: Drag and drop your current resume or click to browse
3. **Submit**: Click "Generate Resume" to process your request
4. **Download**: Once processing is complete, click the download link to get your tailored resume

## Project Structure

```
ResumeMaker/
├── public/
│   └── index.html          # Main HTML file
├── src/
│   ├── App.js              # Main React component
│   ├── App.css             # Component styles
│   ├── index.js            # React entry point
│   └── index.css           # Global styles
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Customization

### Styling

All styles are contained in `src/App.css` and follow the exact specifications provided. Colors, spacing, and typography can be easily modified.

### API Endpoint

To change the webhook endpoint, update the URL in `src/App.js` line 89:

```javascript
const response = await fetch('YOUR_NEW_ENDPOINT', {
```

### File Types

To modify accepted file types, update the `isValidFileType` function in `src/App.js`.

## Development with Mock Server

For development and testing purposes, a mock server is included that simulates the n8n webhook endpoint. This allows you to test the full functionality without needing a running n8n instance.

### Mock Server Features

- **Simulates n8n webhook**: Responds to the same endpoint as your n8n server
- **CORS enabled**: No CORS issues during development
- **Processing delay**: Simulates real-world processing time (2 seconds)
- **Mock download URL**: Returns a sample download link
- **Request logging**: Logs all incoming requests to the console

### Using the Mock Server

1. Start the mock server: `npm run mock-server`
2. The mock server will run on `http://localhost:5678`
3. Your React app will automatically proxy requests to the mock server
4. Check the mock server console for request logs

### Switching to Real n8n

When you're ready to use your real n8n server:

1. Stop the mock server (Ctrl+C)
2. Start your n8n server on port 5678
3. Your React app will automatically connect to the real n8n server

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🚀 Quick Start

### Development

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd ResumeMaker
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start Development Server**
   ```bash
   npm start
   # Visit http://localhost:3000
   ```

### Production Deployment

#### Option 1: Docker (Recommended)

1. **Build and Run with Docker Compose**
   ```bash
   # Basic setup (frontend only)
   docker-compose up -d resume-maker
   
   # Full setup with N8N
   docker-compose up -d
   
   # With reverse proxy
   docker-compose --profile proxy up -d
   ```

2. **Environment Configuration**
   ```bash
   # Create production environment file
   cp .env.production .env.production.local
   
   # Update with your production values
   REACT_APP_N8N_WEBHOOK_URL=https://your-domain.com/webhook-test/your-webhook-id
   REACT_APP_API_BASE_URL=https://your-domain.com
   ```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_ENV` | Environment (development/staging/production) | `development` |
| `REACT_APP_VERSION` | Application version | `1.0.0` |
| `REACT_APP_N8N_WEBHOOK_URL` | N8N webhook endpoint | Required |
| `REACT_APP_API_BASE_URL` | API base URL | `http://localhost:5678` |
| `REACT_APP_API_TIMEOUT` | Request timeout (ms) | `30000` |
| `REACT_APP_ENABLE_ANALYTICS` | Enable analytics tracking | `false` |
| `REACT_APP_ENABLE_DEBUG_LOGS` | Enable debug logging | `true` (dev) |
| `REACT_APP_ENABLE_PARTICLES` | Enable particle animations | `true` |
| `REACT_APP_MAX_FILE_SIZE` | Max upload size (bytes) | `10485760` (10MB) |
| `REACT_APP_ALLOWED_FILE_TYPES` | Allowed file extensions | `.pdf,.doc,.docx,.txt` |

## 🔒 Security Features

- **Content Security Policy (CSP)**: Prevents XSS attacks
- **Security Headers**: X-Frame-Options, X-Content-Type-Options, etc.
- **Input Validation**: File type and size validation
- **Error Boundaries**: Graceful error handling
- **Request Timeouts**: Prevent hanging requests

## 📊 Monitoring & Logging

### Built-in Logging

```javascript
import logger from './utils/logger';

// Log levels: error, warn, info, debug
logger.info('User uploaded file', { fileName, fileSize });
logger.error('API request failed', { status, error });
```

### Error Tracking

- **Error Boundaries**: Catch React component errors
- **Global Error Handler**: Catch unhandled promises
- **Production Logging**: Configurable log levels
- **User-Friendly Errors**: Graceful error messages

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in CI
npm run test:ci
```

## 📦 Build Optimization

### Production Builds

- **Tree Shaking**: Remove unused code
- **Code Splitting**: Lazy load components
- **Bundle Analysis**: `npm run build:analyze`
- **Source Maps**: Disabled in production for security
- **Compression**: Gzip/Brotli enabled

## 🔧 Development Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Development server |
| `npm run build` | Production build |
| `npm run build:prod` | Production build without source maps |
| `npm run build:staging` | Staging build |
| `npm run build:analyze` | Build with bundle analyzer |
| `npm test` | Run tests |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production build |
| `npm run clean` | Clean build artifacts |

## 🐛 Troubleshooting

### Common Issues

1. **Environment Variables Not Loading**
   - Ensure variables start with `REACT_APP_`
   - Restart development server after changes
   - Check `.env` file is not in `.gitignore`

2. **Build Failures**
   - Clear cache: `npm run clean`
   - Update dependencies: `npm update`
   - Check Node.js version compatibility

3. **Docker Issues**
   - Ensure Docker daemon is running
   - Check port conflicts: `docker ps`
   - View logs: `docker-compose logs`

### Debug Mode

Enable debug logging:
```bash
REACT_APP_ENABLE_DEBUG_LOGS=true npm start
```

Access debug info in browser console:
```javascript
// In development mode
window.__APP_CONFIG__ // View current configuration
logger.getLogs()      // View application logs
```

## License

This project is open source and available under the MIT License.

---

**Made with ❤️ using React, Docker, and modern web technologies**
