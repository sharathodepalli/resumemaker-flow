import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import config from './config/config';
import logger from './utils/logger';

function App() {
  const [jobDescription, setJobDescription] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloadFileName, setDownloadFileName] = useState('');
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [processingStage, setProcessingStage] = useState(0);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [particles, setParticles] = useState([]);
  const fileInputRef = useRef(null);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('resume-maker-theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark-theme');
    }
    
    // Log app initialization
    logger.info('Application initialized', {
      version: config.version,
      env: config.env,
      theme: savedTheme || 'light',
    });
  }, []);

  // Initialize particles (only if enabled)
  useEffect(() => {
    if (!config.features.enableParticles) return;

    const generateParticles = () => {
      const newParticles = [];
      for (let i = 0; i < 50; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 4 + 1,
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: (Math.random() - 0.5) * 0.5,
          opacity: Math.random() * 0.5 + 0.2,
          color: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
        });
      }
      setParticles(newParticles);
    };

    generateParticles();
    const interval = setInterval(() => {
      setParticles(prevParticles => 
        prevParticles.map(particle => ({
          ...particle,
          x: (particle.x + particle.speedX) % 100,
          y: (particle.y + particle.speedY) % 100,
        }))
      );
    }, 50);

    return () => clearInterval(interval);
  }, [darkMode]);

  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark-theme');
      localStorage.setItem('resume-maker-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-theme');
      localStorage.setItem('resume-maker-theme', 'light');
    }
    
    logger.logUserAction('theme_toggle', { theme: newDarkMode ? 'dark' : 'light' });
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!jobDescription.trim()) {
      newErrors.jobDescription = 'This field is required.';
    }
    
    if (!resumeFile) {
      newErrors.resumeFile = 'This field is required.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (isValidFileType(file)) {
        setResumeFile(file);
        setErrors(prev => ({ ...prev, resumeFile: '' }));
      }
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && isValidFileType(file)) {
      setResumeFile(file);
      setErrors(prev => ({ ...prev, resumeFile: '' }));
    }
  };

  const isValidFileType = (file) => {
    const fileName = file.name.toLowerCase();
    const isValid = config.upload.allowedFileTypes.some(type => fileName.endsWith(type));
    const isValidSize = file.size <= config.upload.maxFileSize;
    
    if (!isValid) {
      logger.warn('Invalid file type', { fileName, fileType: file.type, allowedTypes: config.upload.allowedFileTypes });
    }
    
    if (!isValidSize) {
      logger.warn('File too large', { fileName, fileSize: file.size, maxSize: config.upload.maxFileSize });
    }
    
    return isValid && isValidSize;
  };

  const removeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleBinaryDownload = (base64Data, fileName) => {
    try {
      // Convert base64 to binary
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Create blob and show download button
      const blob = new Blob([bytes], { 
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      });
      setDownloadUrl(URL.createObjectURL(blob));
      setDownloadFileName(fileName);
    } catch (error) {
      console.error('Error processing base64 for download:', error);
      alert('Error processing the generated resume. Please try again.');
    }
  };



  const pollForCompletion = async (executionId, maxAttempts = 30) => {
    let attempts = 0;
    
    const poll = async () => {
      try {
        const response = await fetch(`/rest/executions/${executionId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.finished) {
            // Execution completed
            setIsProcessing(false);
            if (data.data && data.data.resultData) {
              // Handle the result data
              const result = data.data.resultData.runData;
              // Process the result and trigger download
              handleExecutionResult(result);
            }
            return;
          } else {
            // Still processing
            setProcessingMessage(`Processing... (${attempts + 1}/${maxAttempts})`);
            attempts++;
            if (attempts < maxAttempts) {
              setTimeout(poll, 2000); // Poll every 2 seconds
            } else {
              setIsProcessing(false);
              setProcessingMessage('Processing timeout. Please check your email or try again.');
            }
          }
        }
      } catch (error) {
        console.error('Error polling for completion:', error);
        setIsProcessing(false);
        setProcessingMessage('Error checking status. Please try again.');
      }
    };

    poll();
  };

  const startProcessingAnimation = () => {
    setIsProcessing(true);
    setProcessingStage(0);
    setProcessingProgress(0);
    
    // Stage 1: Analyzing job description (0-25%)
    setTimeout(() => {
      setProcessingStage(1);
      setProcessingMessage('Analyzing job requirements...');
      animateProgress(0, 25, 1500);
    }, 500);
    
    // Stage 2: Processing resume content (25-50%)
    setTimeout(() => {
      setProcessingStage(2);
      setProcessingMessage('Extracting resume content...');
      animateProgress(25, 50, 2000);
    }, 2000);
    
    // Stage 3: Matching skills and experience (50-75%)
    setTimeout(() => {
      setProcessingStage(3);
      setProcessingMessage('Matching skills and experience...');
      animateProgress(50, 75, 1800);
    }, 4000);
    
    // Stage 4: Generating tailored resume (75-95%)
    setTimeout(() => {
      setProcessingStage(4);
      setProcessingMessage('Generating tailored resume...');
      animateProgress(75, 95, 1500);
    }, 5800);
    
    // Stage 5: Finalizing document (95-100%)
    setTimeout(() => {
      setProcessingStage(5);
      setProcessingMessage('Finalizing document...');
      animateProgress(95, 100, 1000);
    }, 7300);
  };
  
  const animateProgress = (start, end, duration) => {
    const startTime = Date.now();
    const progressDiff = end - start;
    
    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentProgress = start + (progressDiff * progress);
      
      setProcessingProgress(currentProgress);
      
      if (progress < 1) {
        requestAnimationFrame(updateProgress);
      }
    };
    
    requestAnimationFrame(updateProgress);
  };

  const handleExecutionResult = (resultData) => {
    // Handle the final result from n8n execution
    // This will depend on your specific n8n workflow output
    console.log('Execution completed:', resultData);
    
    // Look for download URL or binary data in the result
    if (resultData && resultData.length > 0) {
      const lastNode = resultData[resultData.length - 1];
      if (lastNode && lastNode.data && lastNode.data.length > 0) {
        const output = lastNode.data[0];
        if (output.json && output.json.downloadUrl) {
          setDownloadUrl(output.json.downloadUrl);
        } else if (output.binary) {
          // Handle binary data
          const binaryKey = Object.keys(output.binary)[0];
          const binaryData = output.binary[binaryKey];
          handleBinaryDownload(binaryData.data, binaryData.fileName || 'resume.docx');
        }
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    // Start the processing animation immediately
    startProcessingAnimation();

    try {
      // Convert file to base64 for sending in JSON
      const fileReader = new FileReader();
      fileReader.onload = async () => {
        // Extract the Base64 string (remove the data URL prefix)
        const base64File = fileReader.result.split(',')[1];
        
        // Log for debugging (remove in production)
        console.log('File converted to Base64:', {
          fileName: resumeFile.name,
          fileSize: resumeFile.size,
          base64Length: base64File.length,
          base64Preview: base64File.substring(0, 50) + '...'
        });
        
        // Create the JSON payload with Base64 encoded file
        const payload = {
          jobDescription: jobDescription.trim(),
          resumeFile: base64File,  // Base64 string of the file
          fileName: resumeFile.name,
          fileSize: resumeFile.size,
          fileType: resumeFile.type || 'application/octet-stream',
          timestamp: new Date().toISOString()
        };

        const webhookUrl = config.api.webhookUrl;
        const startTime = Date.now();
        
        logger.logApiRequest('POST', webhookUrl, payload);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), config.api.timeout);
        
        try {
          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);
          const responseTime = Date.now() - startTime;
          
          logger.logApiResponse('POST', webhookUrl, response.status, responseTime);

        if (response.ok) {
          const contentType = response.headers.get('content-type');
          
          if (contentType && contentType.includes('application/json')) {
            // Handle JSON response
            const data = await response.json();
            setIsSubmitted(true);
            setIsProcessing(false);
            
            // Handle different response types from n8n
            if (data.downloadUrl) {
              // Direct download URL
              setDownloadUrl(data.downloadUrl);
            } else if (data.fileUrl) {
              // File URL from Google Drive
              setDownloadUrl(data.fileUrl);
            } else if (data.binaryData) {
              // Binary data directly in response
              handleBinaryDownload(data.binaryData, data.fileName || 'resume.docx');
            } else if (data.executionId) {
              // Start polling for completion
              pollForCompletion(data.executionId);
            } else if (data.success) {
              // Success response without immediate download
              console.log('Resume generation completed successfully');
            }
          } else if (contentType && contentType.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document')) {
            // Handle direct binary file response (.docx from n8n)
            const blob = await response.blob();
            const fileName = response.headers.get('content-disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'resume.docx';
            
            // Store the blob for download button
            setDownloadUrl(URL.createObjectURL(blob));
            setDownloadFileName(fileName);
            setIsSubmitted(true);
            setIsProcessing(false);
            setProcessingMessage('Your resume has been generated successfully!');
          } else {
            // Fallback for unexpected content types
            console.error('Received unexpected content type:', contentType);
            throw new Error('Received unexpected response format from server.');
          }
        } else {
          // Handle error responses
          const errorText = await response.text();
          const responseTime = Date.now() - startTime;
          
          logger.error('API request failed', {
            status: response.status,
            statusText: response.statusText,
            body: errorText.substring(0, 500), // Limit error body size
            responseTime,
            url: webhookUrl,
          });
          
          throw new Error(`Request failed: ${response.status} ${response.statusText}`);
        }
        
        } catch (fetchError) {
          clearTimeout(timeoutId);
          
          if (fetchError.name === 'AbortError') {
            const error = new Error('Request timeout');
            logger.error('API request timeout', { 
              timeout: config.api.timeout,
              url: webhookUrl,
            });
            throw error;
          }
          
          throw fetchError;
        }
      };
      
      fileReader.readAsDataURL(resumeFile);
    } catch (error) {
      logger.error('Form submission failed', {
        error: error.message,
        stack: error.stack,
        fileSize: resumeFile?.size,
        fileName: resumeFile?.name,
        jobDescriptionLength: jobDescription.length,
      });
      
      // Provide more specific error messages
      let errorMessage = 'There was an error submitting your request. Please try again.';
      
      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Unable to connect to the server. Please check your internet connection and try again.';
      } else if (error.message.includes('Request timeout')) {
        errorMessage = 'Request timed out. Please try again with a smaller file or check your connection.';
      } else if (error.message.includes('Request failed: 500')) {
        errorMessage = 'Server error occurred. Please try again in a few moments.';
      } else if (error.message.includes('Request failed: 400')) {
        errorMessage = 'Invalid request data. Please check your inputs and try again.';
      } else if (error.message.includes('Request failed:')) {
        errorMessage = `Server responded with an error: ${error.message}`;
      }
      
      alert(errorMessage);
      setIsProcessing(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="app">
        {/* Animated Particles Background */}
        {config.features.enableParticles && (
          <div className="particles-container">
            {particles.map((particle) => (
              <div
                key={particle.id}
                className="particle"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  background: particle.color,
                  opacity: particle.opacity,
                }}
              />
            ))}
          </div>
        )}

        {/* Theme Toggle Button */}
        <button 
          className="theme-toggle" 
          onClick={toggleTheme}
          aria-label={`Switch to ${darkMode ? 'light' : 'dark'} theme`}
        >
          <div className="theme-toggle-track">
            <div className={`theme-toggle-thumb ${darkMode ? 'dark' : 'light'}`}>
              {darkMode ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
                  <path d="m12 1-3 3-3-3m6 0 3 3 3-3M1 12l3-3 3 3m0-6-3-3-3 3m0 6-3 3 3 3m0-6 3-3-3-3m0 6 3 3-3-3m6 0 3 3 3-3" stroke="currentColor" strokeWidth="2"/>
                </svg>
              )}
            </div>
          </div>
        </button>

        <div className="card">
          <div className="success-message">
            {isProcessing ? (
              <>
                <div className="processing-container">
                  <div className="processing-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="progress-container">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${processingProgress}%` }}
                      ></div>
                    </div>
                    <div className="progress-text">{Math.round(processingProgress)}%</div>
                  </div>
                  <div className="processing-stages">
                    <div className={`stage ${processingStage >= 1 ? 'active' : ''}`}>
                      <div className="stage-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </div>
                      <span>Analyzing</span>
                    </div>
                    <div className={`stage ${processingStage >= 2 ? 'active' : ''}`}>
                      <div className="stage-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </div>
                      <span>Extracting</span>
                    </div>
                    <div className={`stage ${processingStage >= 3 ? 'active' : ''}`}>
                      <div className="stage-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </div>
                      <span>Matching</span>
                    </div>
                    <div className={`stage ${processingStage >= 4 ? 'active' : ''}`}>
                      <div className="stage-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </div>
                      <span>Generating</span>
                    </div>
                    <div className={`stage ${processingStage >= 5 ? 'active' : ''}`}>
                      <div className="stage-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </div>
                      <span>Finalizing</span>
                    </div>
                  </div>
                  <p className="processing-message">{processingMessage}</p>
                </div>
              </>
            ) : (
              <>
                <div className="success-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
                            <p className="success-text">
              {downloadUrl ? 'Your resume has been generated successfully!' : 'Your resume generation has started. You\'ll see a download link here shortly.'}
            </p>
                {downloadUrl && (
                  <a 
                    href={downloadUrl} 
                    className="download-button"
                    download={downloadFileName}
                    onClick={() => {
                      // Clean up the blob URL after download
                      setTimeout(() => {
                        URL.revokeObjectURL(downloadUrl);
                      }, 1000);
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '8px'}}>
                      <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Download Your New Resume
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Animated Particles Background */}
      {config.features.enableParticles && (
        <div className="particles-container">
          {particles.map((particle) => (
            <div
              key={particle.id}
              className="particle"
              style={{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                background: particle.color,
                opacity: particle.opacity,
              }}
            />
          ))}
        </div>
      )}

      {/* Theme Toggle Button */}
      <button 
        className="theme-toggle" 
        onClick={toggleTheme}
        aria-label={`Switch to ${darkMode ? 'light' : 'dark'} theme`}
      >
        <div className="theme-toggle-track">
          <div className={`theme-toggle-thumb ${darkMode ? 'dark' : 'light'}`}>
            {darkMode ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
                <path d="m12 1-3 3-3-3m6 0 3 3 3-3M1 12l3-3 3 3m0-6-3-3-3 3m0 6-3 3 3 3m0-6 3-3-3-3m0 6 3 3-3-3m6 0 3 3 3-3" stroke="currentColor" strokeWidth="2"/>
              </svg>
            )}
          </div>
        </div>
      </button>

      <div className="card">
        <div className="header">
          <h1 className="title" data-text="ResumeCraft Pro">ResumeCraft Pro</h1>
          <p className="subtitle">
            Transform your resume with precision. Upload your current resume and job description to receive a perfectly tailored document.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="jobDescription" className="label">
              <span className="label-icon">JD</span>
              Job Description
            </label>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                if (errors.jobDescription) {
                  setErrors(prev => ({ ...prev, jobDescription: '' }));
                }
              }}
              placeholder="Paste the full job description here…"
              className={`textarea ${errors.jobDescription ? 'error' : ''}`}
              disabled={isSubmitting}
            />
            {errors.jobDescription && (
              <p className="error-text">{errors.jobDescription}</p>
            )}
            <p className="helper-text">Up to 5,000 characters</p>
          </div>

          <div className="form-group">
            <label className="label">
              <span className="label-icon">CV</span>
              Your Current Resume
            </label>
            <div
              className={`upload-area ${errors.resumeFile ? 'error' : ''} ${resumeFile ? 'has-file' : ''}`}
              onDrop={handleFileDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
            >
              {resumeFile ? (
                <div className="file-info">
                  <span className="file-name">{resumeFile.name}</span>
                  <button
                    type="button"
                    className="remove-file"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile();
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <>
                  <div className="upload-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 16L12 8M12 8L15 11M12 8L9 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 15V16C3 18.8284 3 20.2426 3.87868 21.1213C4.75736 22 6.17157 22 9 22H15C17.8284 22 19.2426 22 20.1213 21.1213C21 20.2426 21 18.8284 21 16V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                  <p className="upload-text">
                    Drag & drop your resume here or click to browse
                  </p>
                  <p className="upload-formats">Accepted formats: .pdf, .doc, .docx, .txt</p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.doc,.docx,.txt"
              style={{ display: 'none' }}
              disabled={isSubmitting}
            />
            {errors.resumeFile && (
              <p className="error-text">{errors.resumeFile}</p>
            )}
          </div>

          <button
            type="submit"
            className={`submit-button ${isSubmitting ? 'submitting' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="spinner"></div>
                Processing...
              </>
            ) : (
              'Generate Resume'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default App; 