// Test script to verify Base64 conversion
const fs = require('fs');

// Create a test file
const testContent = 'This is a test resume file content.';
fs.writeFileSync('test-resume.txt', testContent);

// Convert to Base64
const fileBuffer = fs.readFileSync('test-resume.txt');
const base64String = fileBuffer.toString('base64');

console.log('=== Base64 Conversion Test ===');
console.log('Original content:', testContent);
console.log('Base64 string:', base64String);
console.log('Base64 length:', base64String.length);
console.log('Decoded back:', Buffer.from(base64String, 'base64').toString());

// Test the webhook with Base64 data
const fetch = require('node-fetch');

async function testWebhookWithBase64() {
  try {
    const payload = {
      jobDescription: 'Test job description for Base64 verification',
      resumeFile: base64String
    };

    console.log('\n=== Testing Webhook with Base64 ===');
    console.log('Payload:', JSON.stringify(payload, null, 2));

    const response = await fetch('http://localhost:5678/webhook-test/27cc75a6-e203-48ac-8a5c-236639f7a95f', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Webhook test successful!');
      console.log('Response:', data);
    } else {
      console.log('❌ Webhook test failed:', response.status, response.statusText);
    }
  } catch (error) {
    console.error('❌ Error testing webhook:', error.message);
  }
}

testWebhookWithBase64();

// Clean up
fs.unlinkSync('test-resume.txt'); 