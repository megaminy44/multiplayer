const http = require('http');

const testUrl = 'http://localhost:3000';

function testSecurityHeaders() {
  return new Promise((resolve, reject) => {
    http.get(testUrl, (res) => {
      const headers = res.headers;
      
      console.log('\n🔒 Testing Security Headers...\n');
      
      let allPassed = true;
      
      // Test 1: MIME Type Sniffing Prevention
      const contentTypeOptions = headers['x-content-type-options'];
      if (contentTypeOptions === 'nosniff') {
        console.log('✅ MIME Type Sniffing Prevention: PASSED');
      } else {
        console.log('❌ MIME Type Sniffing Prevention: FAILED');
        allPassed = false;
      }
      
      // Test 2: XSS Protection
      const xssProtection = headers['x-xss-protection'];
      if (xssProtection === '1; mode=block') {
        console.log('✅ XSS Protection: PASSED');
      } else {
        console.log('❌ XSS Protection: FAILED');
        allPassed = false;
      }
      
      // Test 3: Caching Prevention
      const cacheControl = headers['cache-control'];
      if (cacheControl && cacheControl.includes('no-cache') && cacheControl.includes('no-store')) {
        console.log('✅ Caching Prevention: PASSED');
      } else {
        console.log('❌ Caching Prevention: FAILED');
        allPassed = false;
      }
      
      // Test 4: PHP Header Obfuscation
      const poweredBy = headers['x-powered-by'];
      if (poweredBy === 'PHP 7.4.3') {
        console.log('✅ PHP Header Obfuscation: PASSED');
      } else {
        console.log('❌ PHP Header Obfuscation: FAILED');
        allPassed = false;
      }
      
      // Test 5: Frame Options
      const frameOptions = headers['x-frame-options'];
      if (frameOptions === 'DENY') {
        console.log('✅ Frame Options: PASSED');
      } else {
        console.log('❌ Frame Options: FAILED');
        allPassed = false;
      }
      
      // Test 6: HSTS Header
      const strictTransportSecurity = headers['strict-transport-security'];
      if (strictTransportSecurity) {
        console.log('✅ HSTS Header: PASSED');
      } else {
        console.log('⚠️  HSTS Header: Not present (normal for HTTP)');
      }
      
      console.log('\n' + '='.repeat(50));
      if (allPassed) {
        console.log('🎉 ALL SECURITY TESTS PASSED!');
      } else {
        console.log('❌ SOME SECURITY TESTS FAILED');
      }
      console.log('='.repeat(50));
      
      resolve(allPassed);
    }).on('error', (err) => {
      console.log('❌ Cannot connect to server. Make sure the server is running on port 3000');
      console.log('   Run: npm start');
      reject(err);
    });
  });
}

// Run tests if this script is executed directly
if (require.main === module) {
  testSecurityHeaders().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(err => {
    console.error('Test failed:', err);
    process.exit(1);
  });
}

module.exports = testSecurityHeaders;
