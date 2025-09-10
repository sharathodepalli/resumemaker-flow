const fetch = require('node-fetch');

async function testWebhook() {
  console.log('Testing webhook endpoint...');
  
  try {
    const response = await fetch('http://localhost:5678/webhook-test/27cc75a6-e203-48ac-8a5c-236639f7a95f', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobDescription: 'Software Engineer position at a tech company',
        resumeFile: 'base64-encoded-resume-content'
      })
    });

    const data = await response.json();
    console.log('✅ Webhook test successful!');
    console.log('Response:', data);
  } catch (error) {
    console.error('❌ Webhook test failed:', error.message);
  }
}

testWebhook(); 