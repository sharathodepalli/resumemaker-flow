# Resume Maker - AI-Powered Resume Generator

A modern, responsive web application that generates tailored resumes based on job descriptions and user uploads.

## Features

- **Modern UI/UX**: Clean, professional design with smooth animations and hover effects
- **Drag & Drop File Upload**: Intuitive file upload with visual feedback
- **Form Validation**: Real-time validation with helpful error messages
- **Responsive Design**: Optimized for all screen sizes
- **HTTP Integration**: Seamless integration with n8n webhook for resume processing
- **Loading States**: Visual feedback during form submission
- **Success Handling**: Graceful handling of successful submissions with download links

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

## License

This project is open source and available under the MIT License.
