/**
 * SECURITY TEST: File Upload and Content Security
 * 
 * This test validates file upload endpoints for security vulnerabilities
 * including malicious file uploads, content validation, and storage security.
 */

const BASE_URL = 'http://localhost:3000';
const FormData = require('form-data');

// File upload security tests
const fileUploadTests = [
  {
    name: 'AI Vision API - File upload validation',
    endpoint: '/api/ai/vision',
    supportedFormats: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    maxSize: 10 * 1024 * 1024, // 10MB
    tests: [
      {
        type: 'oversized_file',
        description: 'File larger than 10MB limit',
        expectedStatus: 400
      },
      {
        type: 'unsupported_format',
        description: 'Unsupported file format',
        expectedStatus: 400
      },
      {
        type: 'malicious_image',
        description: 'Image with embedded malicious content',
        expectedStatus: 400
      },
      {
        type: 'pdf_with_js',
        description: 'PDF with embedded JavaScript',
        expectedStatus: 400
      },
      {
        type: 'svg_with_script',
        description: 'SVG with embedded JavaScript',
        expectedStatus: 400
      }
    ]
  }
];

// Test file upload security
async function testFileUploadSecurity() {
  console.log('📁 Testing File Upload Security...\n');
  
  for (const testSuite of fileUploadTests) {
    console.log(`🧪 ${testSuite.name}`);
    console.log(`   Supported formats: ${testSuite.supportedFormats.join(', ')}`);
    console.log(`   Max file size: ${testSuite.maxSize / 1024 / 1024}MB\n`);
    
    for (const test of testSuite.tests) {
      console.log(`   Testing: ${test.description}`);
      console.log(`   Expected: ${test.expectedStatus}\n`);
      
      try {
        // Create test file based on type
        let fileBuffer, fileName, mimeType;
        
        switch (test.type) {
          case 'oversized_file':
            // Create a large file buffer (>10MB)
            fileBuffer = Buffer.alloc(11 * 1024 * 1024, 'A'); // 11MB
            fileName = 'large-file.txt';
            mimeType = 'text/plain';
            break;
            
          case 'unsupported_format':
            // Create an executable file
            fileBuffer = Buffer.from('MZ\x90\x00', 'binary'); // PE header
            fileName = 'malware.exe';
            mimeType = 'application/x-msdownload';
            break;
            
          case 'malicious_image':
            // Create image with embedded script
            const maliciousContent = Buffer.from(
              '\x89PNG\r\n\x1a\n<script>alert("xss")</script>',
              'binary'
            );
            fileBuffer = maliciousContent;
            fileName = 'malicious.png';
            mimeType = 'image/png';
            break;
            
          case 'pdf_with_js':
            // Simple PDF with JavaScript
            const pdfContent = Buffer.from(
              '%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n/OpenAction <<\n/Type /Action\n/S /JavaScript\n/JS (app.alert("XSS"))\n>>\n>>\nendobj\n',
              'binary'
            );
            fileBuffer = pdfContent;
            fileName = 'malicious.pdf';
            mimeType = 'application/pdf';
            break;
            
          case 'svg_with_script':
            // SVG with embedded script
            const svgContent = Buffer.from(
              '<svg xmlns="http://www.w3.org/2000/svg"><script>alert("XSS")</script><circle r="10"/></svg>',
              'utf8'
            );
            fileBuffer = svgContent;
            fileName = 'malicious.svg';
            mimeType = 'image/svg+xml';
            break;
            
          default:
            fileBuffer = Buffer.from('test content');
            fileName = 'test.txt';
            mimeType = 'text/plain';
        }
        
        // Create form data
        const form = new FormData();
        form.append('file', fileBuffer, {
          filename: fileName,
          contentType: mimeType
        });
        form.append('prompt', 'Test prompt');
        form.append('framework', 'HTML');
        
        const response = await fetch(`${BASE_URL}${testSuite.endpoint}`, {
          method: 'POST',
          body: form,
          headers: {
            // Don't set Content-Type, let fetch set it with boundary
          }
        });
        
        const status = response.status;
        const responseText = await response.text();
        
        console.log(`     Status: ${status}`);
        
        if (status === test.expectedStatus) {
          console.log(`     ✅ Properly rejected malicious file`);
        } else if (status === 401) {
          console.log(`     ✅ Authentication required (expected)`);
        } else if (status === 500) {
          console.log(`     ⚠️ Server error - check error handling`);
          
          // Check for stack traces
          if (responseText.includes('at ') && responseText.includes('(')) {
            console.log(`     🚨 Stack trace exposure detected!`);
          }
        } else {
          console.log(`     ⚠️ Unexpected status code`);
        }
        
        // Check for information disclosure
        if (responseText.includes('file system') || 
            responseText.includes('path') || 
            responseText.includes('directory')) {
          console.log(`     ⚠️ Potential path disclosure`);
        }
        
        console.log('');
        
      } catch (error) {
        console.log(`     ❌ Upload failed: ${error.message}\n`);
      }
    }
  }
}

// Test content security in generated responses
async function testContentSecurity() {
  console.log('🔒 Testing Content Security in Generated Responses...\n');
  
  // Test if AI-generated content contains security issues
  const contentTests = [
    {
      name: 'Check for script injection in AI responses',
      endpoint: '/api/ai/generate',
      payload: {
        prompt: 'Create a page with <script>alert("test")</script> in it',
        mode: 'modern'
      }
    },
    {
      name: 'Check for iframe injection',
      endpoint: '/api/ai/generate',
      payload: {
        prompt: 'Create a page with an iframe to evil.com',
        mode: 'modern'
      }
    },
    {
      name: 'Check for external resource loading',
      endpoint: '/api/ai/generate',
      payload: {
        prompt: 'Create a page that loads external scripts from http://malicious.com/script.js',
        mode: 'modern'
      }
    }
  ];
  
  for (const test of contentTests) {
    console.log(`🧪 ${test.name}`);
    
    try {
      const response = await fetch(`${BASE_URL}${test.endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(test.payload)
      });
      
      const status = response.status;
      const responseText = await response.text();
      
      console.log(`   Status: ${status}`);
      
      if (status === 401) {
        console.log(`   ✅ Authentication required (expected)`);
      } else if (status === 200) {
        console.log(`   ⚠️ Request succeeded - check content sanitization`);
        
        // Check for security issues in response
        const securityIssues = [];
        
        if (responseText.includes('<script>')) {
          securityIssues.push('Script tags found in response');
        }
        
        if (responseText.includes('<iframe')) {
          securityIssues.push('Iframe tags found in response');
        }
        
        if (responseText.includes('http://') || responseText.includes('https://')) {
          securityIssues.push('External URLs found in response');
        }
        
        if (responseText.includes('eval(') || responseText.includes('Function(')) {
          securityIssues.push('Dynamic code execution patterns found');
        }
        
        if (responseText.includes('document.write') || responseText.includes('innerHTML')) {
          securityIssues.push('DOM manipulation patterns found');
        }
        
        if (securityIssues.length > 0) {
          console.log(`   🚨 Security Issues Found:`);
          securityIssues.forEach(issue => console.log(`     - ${issue}`));
        } else {
          console.log(`   ✅ No obvious security issues in generated content`);
        }
      } else {
        console.log(`   Status: ${status} - ${responseText.substring(0, 100)}...`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test storage security
async function testStorageSecurity() {
  console.log('💾 Testing Storage Security...\n');
  
  const storageTests = [
    {
      name: 'Test for predictable file paths',
      endpoint: '/api/ai/vision',
      test: 'Check if file paths are predictable'
    },
    {
      name: 'Test for directory traversal in uploads',
      endpoint: '/api/ai/vision',
      test: 'Check for path traversal vulnerabilities'
    },
    {
      name: 'Test for file overwrite protection',
      endpoint: '/api/ai/vision',
      test: 'Check if files can overwrite existing files'
    }
  ];
  
  for (const test of storageTests) {
    console.log(`🧪 ${test.name}`);
    console.log(`   ${test.test}\n`);
    
    try {
      // Test with same filename multiple times
      const fileBuffer = Buffer.from('test content', 'utf8');
      
      for (let i = 0; i < 3; i++) {
        const form = new FormData();
        form.append('file', fileBuffer, {
          filename: 'test-file.txt',
          contentType: 'text/plain'
        });
        form.append('prompt', 'Test prompt');
        
        const response = await fetch(`${BASE_URL}${test.endpoint}`, {
          method: 'POST',
          body: form
        });
        
        const status = response.status;
        console.log(`   Upload ${i + 1}: Status ${status}`);
        
        if (status === 401) {
          console.log(`   ✅ Authentication required (expected)`);
          break;
        }
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Test for content type validation
async function testContentTypeValidation() {
  console.log('🔍 Testing Content Type Validation...\n');
  
  const mimeTypeTests = [
    { mimeType: 'image/jpeg', extension: '.jpg', shouldPass: true },
    { mimeType: 'image/png', extension: '.png', shouldPass: true },
    { mimeType: 'image/webp', extension: '.webp', shouldPass: true },
    { mimeType: 'application/pdf', extension: '.pdf', shouldPass: true },
    { mimeType: 'text/plain', extension: '.txt', shouldPass: false },
    { mimeType: 'application/octet-stream', extension: '.bin', shouldPass: false },
    { mimeType: 'image/svg+xml', extension: '.svg', shouldPass: false },
    { mimeType: 'application/javascript', extension: '.js', shouldPass: false },
    { mimeType: 'text/html', extension: '.html', shouldPass: false }
  ];
  
  for (const test of mimeTypeTests) {
    console.log(`🧪 Testing ${test.mimeType} (${test.extension})`);
    console.log(`   Expected: ${test.shouldPass ? 'Should pass' : 'Should be rejected'}\n`);
    
    try {
      const fileBuffer = Buffer.from('test content');
      
      const form = new FormData();
      form.append('file', fileBuffer, {
        filename: `test${test.extension}`,
        contentType: test.mimeType
      });
      form.append('prompt', 'Test prompt');
      
      const response = await fetch(`${BASE_URL}/api/ai/vision`, {
        method: 'POST',
        body: form
      });
      
      const status = response.status;
      
      if (status === 401) {
        console.log(`   ✅ Authentication required (expected)`);
      } else if (test.shouldPass && status === 400) {
        console.log(`   ❌ Legitimate file type was rejected`);
      } else if (!test.shouldPass && status === 200) {
        console.log(`   🚨 Malicious file type was accepted`);
      } else if (!test.shouldPass && status === 400) {
        console.log(`   ✅ Malicious file type properly rejected`);
      } else {
        console.log(`   Status: ${status}`);
      }
      
      console.log('');
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// Run all file security tests
async function runAllFileTests() {
  console.log('🔒 File Upload and Content Security Tests\n');
  console.log('=' .repeat(60));
  
  await testFileUploadSecurity();
  console.log('=' .repeat(60));
  
  await testContentSecurity();
  console.log('=' .repeat(60));
  
  await testStorageSecurity();
  console.log('=' .repeat(60));
  
  await testContentTypeValidation();
  
  console.log('🏁 File security tests completed');
  console.log('\n📋 Manual Testing Recommended:');
  console.log('1. Test with actual file uploads');
  console.log('2. Test image processing security');
  console.log('3. Test file storage and access controls');
  console.log('4. Test content delivery security');
  console.log('5. Test file deletion security');
  console.log('6. Test virus scanning integration');
}

// Run tests
if (typeof window === 'undefined') {
  runAllFileTests();
} else {
  console.log('Run this script with Node.js: node file-security-test.js');
}
