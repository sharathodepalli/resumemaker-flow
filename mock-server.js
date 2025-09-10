const express = require('express');
const cors = require('cors');
const app = express();
const port = 5678;

// Enable CORS for all routes
app.use(cors());

// Parse JSON bodies
app.use(express.json({ limit: '50mb' }));

// Mock webhook endpoint
app.post('/webhook-test/27cc75a6-e203-48ac-8a5c-236639f7a95f', (req, res) => {
  console.log('Webhook received:');
  console.log('Job Description:', req.body.jobDescription ? req.body.jobDescription.substring(0, 100) + '...' : 'None');
  console.log('Resume File:', req.body.resumeFile ? 'Base64 file received (' + req.body.resumeFile.length + ' characters)' : 'None');
  
  // Simulate processing delay
  setTimeout(() => {
    // Return a mock download URL
    res.json({
      success: true,
      message: 'Resume generated successfully',
      downloadUrl: 'https://example.com/resume-generated.docx',
      timestamp: new Date().toISOString()
    });
  }, 2000); // 2 second delay to simulate processing
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Mock n8n server is running' });
});

// Catch-all route for webhook-test
app.all('/webhook-test/*', (req, res) => {
  console.log(`Received ${req.method} request to ${req.path}`);
  res.status(404).json({
    error: 'Webhook not found',
    message: 'The specified webhook endpoint does not exist',
    availableEndpoints: ['/webhook-test/27cc75a6-e203-48ac-8a5c-236639f7a95f']
  });
});

app.listen(port, () => {
  console.log(`Mock n8n server running at http://localhost:${port}`);
  console.log(`Webhook endpoint: http://localhost:${port}/webhook-test/27cc75a6-e203-48ac-8a5c-236639f7a95f`);
  console.log(`Health check: http://localhost:${port}/health`);
}); 