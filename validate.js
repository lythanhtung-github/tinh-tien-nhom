/**
 * Validation Script for Expense Splitter
 * 
 * Validates project structure and required files before deployment.
 * Run: node validate.js
 */

const fs = require('fs');
const path = require('path');

// ============================================
// REQUIRED FILES
// ============================================
const REQUIRED_FILES = {
  // Root files
  root: [
    'index.html',
    'manifest.json',
    'sw.js',
    'robots.txt',
    'sitemap.xml',
    '.nojekyll',
    'README.md',
    'AGENTS.md',
    'CHANGELOG.md',
    '.gitignore'
  ],
  
  // CSS files
  css: [
    'css/variables.css',
    'css/reset.css',
    'css/global.css',
    'css/layout.css',
    'css/components.css',
    'css/members.css',
    'css/expenses.css',
    'css/summary.css',
    'css/settlement.css',
    'css/animations.css',
    'css/responsive.css'
  ],
  
  // JS files
  js: [
    'js/main.js',
    'js/config.js',
    'js/state.js',
    'js/storage.js',
    'js/sync.js',
    'js/utils.js',
    'js/calculations.js',
    'js/validation.js',
    'js/render.js',
    'js/modules/members.js',
    'js/modules/expenses.js',
    'js/modules/summary.js',
    'js/modules/settlement.js',
    'js/modules/export.js',
    'js/components/modal.js',
    'js/components/toast.js',
    'js/components/dropdown.js',
    'js/components/confirm.js'
  ],
  
  // Assets
  assets: [
    'assets/icons/icon-192.png',
    'assets/icons/icon-512.png'
  ],
  
  // Docs
  docs: [
    'docs/PROJECT.md',
    'docs/FEATURES.md',
    'docs/UI-UX.md',
    'docs/DATA-STRUCTURE.md',
    'docs/BUSINESS-LOGIC.md',
    'docs/TESTING.md',
    'docs/pharse1.md'
  ],
  
  // GitHub workflow
  github: [
    '.github/workflows/pages.yml'
  ]
};

// ============================================
// VALIDATION CHECKS
// ============================================
const CHECKS = {
  // Check file exists
  exists: (filePath) => {
    return fs.existsSync(filePath);
  },
  
  // Check file is not empty
  notEmpty: (filePath) => {
    const stats = fs.statSync(filePath);
    return stats.size > 0;
  },
  
  // Check HTML has required meta tags
  htmlMeta: (filePath) => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const checks = [
      { pattern: /<meta name="viewport"/, name: 'viewport meta' },
      { pattern: /<meta charset="utf-8"/i, name: 'charset meta' },
      { pattern: /<link rel="manifest"/, name: 'manifest link' },
      { pattern: /<script src="sw.js"/, name: 'service worker registration' },
      { pattern: /<title>/, name: 'title tag' }
    ];
    
    const results = [];
    for (const check of checks) {
      if (!check.pattern.test(content)) {
        results.push(`Missing: ${check.name}`);
      }
    }
    return results;
  },
  
  // Check manifest.json is valid JSON
  validManifest: (filePath) => {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const manifest = JSON.parse(content);
      
      const required = ['name', 'short_name', 'start_url', 'display', 'icons'];
      const missing = required.filter(f => !manifest[f]);
      
      if (missing.length > 0) {
        return [`Manifest missing fields: ${missing.join(', ')}`];
      }
      return [];
    } catch (e) {
      return [`Invalid JSON: ${e.message}`];
    }
  },
  
  // Check service worker has required event listeners
  validSW: (filePath) => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const required = ['install', 'activate', 'fetch'];
    const missing = required.filter(event => !content.includes(`'${event}'`) && !content.includes(`"${event}"`));
    
    if (missing.length > 0) {
      return [`SW missing event listeners: ${missing.join(', ')}`];
    }
    return [];
  },
  
  // Check CSS has required variables
  cssVariables: (filePath) => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const required = [
      '--color-primary',
      '--color-bg',
      '--gradient-primary',
      '--radius-lg',
      '--shadow-lg',
      '--font-display',
      '--font-ui',
      '--font-mono'
    ];
    
    const missing = required.filter(v => !content.includes(v));
    if (missing.length > 0) {
      return [`Missing CSS variables: ${missing.join(', ')}`];
    }
    return [];
  },
  
  // Check JS has no syntax errors (basic)
  jsSyntax: (filePath) => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const errors = [];
    
    // Check for common issues
    if (content.includes('console.log') && !filePath.includes('main.js')) {
      // Warning only
    }
    
    // Check for unclosed braces (basic)
    const openBraces = (content.match(/\{/g) || []).length;
    const closeBraces = (content.match(/\}/g) || []).length;
    if (openBraces !== closeBraces) {
      errors.push(`Mismatched braces: ${openBraces} open vs ${closeBraces} close`);
    }
    
    // Check for unclosed parentheses
    const openParens = (content.match(/\(/g) || []).length;
    const closeParens = (content.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      errors.push(`Mismatched parentheses: ${openParens} open vs ${closeParens} close`);
    }
    
    return errors;
  }
};

// ============================================
// MAIN VALIDATION
// ============================================
function validate() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║       Expense Splitter - Pre-deployment Validation       ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  
  let totalChecks = 0;
  let passedChecks = 0;
  let warnings = 0;
  const errors = [];
  
  // Check all required files
  for (const [category, files] of Object.entries(REQUIRED_FILES)) {
    console.log(`\n📁 Checking ${category.toUpperCase()} (${files.length} files)...`);
    
    for (const file of files) {
      totalChecks++;
      const fullPath = path.join('.', file);
      
      if (!CHECKS.exists(fullPath)) {
        errors.push(`❌ MISSING: ${file}`);
        console.log(`  ❌ ${file} - NOT FOUND`);
        continue;
      }
      
      if (!CHECKS.notEmpty(fullPath)) {
        errors.push(`❌ EMPTY: ${file}`);
        console.log(`  ⚠️  ${file} - EMPTY FILE`);
        warnings++;
        continue;
      }
      
      passedChecks++;
      console.log(`  ✅ ${file}`);
    }
  }
  
  // Special validations
  console.log('\n🔍 Running special validations...\n');
  
  // HTML meta tags
  totalChecks++;
  const htmlErrors = CHECKS.htmlMeta('./index.html');
  if (htmlErrors.length > 0) {
    errors.push(...htmlErrors.map(e => `HTML: ${e}`));
    console.log(`  ❌ HTML Meta: ${htmlErrors.join(', ')}`);
  } else {
    passedChecks++;
    console.log('  ✅ HTML Meta tags');
  }
  
  // Manifest
  totalChecks++;
  const manifestErrors = CHECKS.validManifest('./manifest.json');
  if (manifestErrors.length > 0) {
    errors.push(...manifestErrors.map(e => `Manifest: ${e}`));
    console.log(`  ❌ Manifest: ${manifestErrors.join(', ')}`);
  } else {
    passedChecks++;
    console.log('  ✅ Manifest.json');
  }
  
  // Service Worker
  totalChecks++;
  const swErrors = CHECKS.validSW('./sw.js');
  if (swErrors.length > 0) {
    errors.push(...swErrors.map(e => `SW: ${e}`));
    console.log(`  ❌ Service Worker: ${swErrors.join(', ')}`);
  } else {
    passedChecks++;
    console.log('  ✅ Service Worker');
  }
  
  // CSS Variables
  totalChecks++;
  const cssErrors = CHECKS.cssVariables('./css/variables.css');
  if (cssErrors.length > 0) {
    errors.push(...cssErrors.map(e => `CSS: ${e}`));
    console.log(`  ❌ CSS Variables: ${cssErrors.join(', ')}`);
  } else {
    passedChecks++;
    console.log('  ✅ CSS Variables');
  }
  
  // JS Syntax (sample check on main files)
  const jsMainFiles = ['js/main.js', 'js/state.js', 'js/storage.js', 'js/sync.js'];
  for (const file of jsMainFiles) {
    totalChecks++;
    const jsErrors = CHECKS.jsSyntax(file);
    if (jsErrors.length > 0) {
      errors.push(...jsErrors.map(e => `${file}: ${e}`));
      console.log(`  ❌ ${file}: ${jsErrors.join(', ')}`);
    } else {
      passedChecks++;
      console.log(`  ✅ ${file} syntax`);
    }
  }
  
  // Summary
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║                      VALIDATION SUMMARY                   ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log(`\n  Total Checks: ${totalChecks}`);
  console.log(`  ✅ Passed: ${passedChecks}`);
  console.log(`  ⚠️  Warnings: ${warnings}`);
  console.log(`  ❌ Errors: ${errors.length}`);
  
  if (errors.length > 0) {
    console.log('\n  ERRORS:');
    for (const error of errors) {
      console.log(`    - ${error}`);
    }
    console.log('\n  ❌ VALIDATION FAILED - Fix errors before deploy');
    process.exit(1);
  } else {
    console.log('\n  ✅ ALL CHECKS PASSED - Ready for deployment!');
    process.exit(0);
  }
}

// Run validation
validate();