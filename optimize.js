/**
 * Optimization Script for Expense Splitter
 * 
 * Optional script to minify CSS/JS for production deployment.
 * Run: node optimize.js
 * 
 * Note: This project is designed to work WITHOUT a build step.
 * This script is optional for further optimization on GitHub Pages.
 */

const fs = require('fs');
const path = require('path');
const { minify } = require('terser');
const postcss = require('postcss');
const cssnano = require('cssnano');

// ============================================
// CONFIG
// ============================================
const CONFIG = {
  // Source directories
  cssDir: './css',
  jsDir: './js',
  
  // Output directories (for optimized version)
  outDir: './dist',
  
  // Files to process
  cssFiles: [
    'variables.css',
    'reset.css',
    'global.css',
    'layout.css',
    'components.css',
    'members.css',
    'expenses.css',
    'summary.css',
    'settlement.css',
    'animations.css',
    'responsive.css'
  ],
  
  jsFiles: [
    'main.js',
    'config.js',
    'state.js',
    'storage.js',
    'sync.js',
    'utils.js',
    'calculations.js',
    'validation.js',
    'render.js',
    'modules/members.js',
    'modules/expenses.js',
    'modules/summary.js',
    'modules/settlement.js',
    'modules/export.js',
    'components/modal.js',
    'components/toast.js',
    'components/dropdown.js',
    'components/confirm.js'
  ],
  
  // Assets to copy (not optimize)
  assetDirs: ['assets'],
  
  // Files to copy as-is
  rootFiles: ['index.html', 'manifest.json', 'sw.js', 'robots.txt', 'sitemap.xml', '.nojekyll']
};

// ============================================
// HELPERS
// ============================================
async function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function log(msg, type = 'info') {
  const colors = {
    info: '\x1b[36m',
    success: '\x1b[32m',
    error: '\x1b[31m',
    warn: '\x1b[33m',
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}[${type.toUpperCase()}]${colors.reset} ${msg}`);
}

// ============================================
// MINIFY CSS
// ============================================
async function minifyCSS() {
  log('Minifying CSS...');
  
  const cssFiles = CONFIG.cssFiles.filter(f => fs.existsSync(path.join(CONFIG.cssDir, f)));
  let totalOriginal = 0;
  let totalMinified = 0;
  
  for (const file of cssFiles) {
    const inputPath = path.join(CONFIG.cssDir, file);
    const outputPath = path.join(CONFIG.outDir, 'css', file);
    
    const css = fs.readFileSync(inputPath, 'utf-8');
    totalOriginal += css.length;
    
    try {
      const result = await postcss([cssnano({
        preset: 'default',
        discardComments: { removeAll: true },
        normalizeWhitespace: true,
        minifyFontValues: { removeQuotes: false },
        reduceIdents: false, // Keep CSS variable names
        zindex: false
      })]).process(css, { from: inputPath, to: outputPath });
      
      await ensureDir(path.dirname(outputPath));
      fs.writeFileSync(outputPath, result.css);
      totalMinified += result.css.length;
      
      const savings = ((1 - result.css.length / css.length) * 100).toFixed(1);
      log(`  ${file}: ${css.length} → ${result.css.length} bytes (${savings}% smaller)`);
    } catch (error) {
      log(`  ${file}: FAILED - ${error.message}`, 'error');
      // Copy original on failure
      await ensureDir(path.dirname(outputPath));
      fs.writeFileSync(outputPath, css);
    }
  }
  
  const totalSavings = ((1 - totalMinified / totalOriginal) * 100).toFixed(1);
  log(`CSS Total: ${totalOriginal} → ${totalMinified} bytes (${totalSavings}% smaller)`, 'success');
}

// ============================================
// MINIFY JS
// ============================================
async function minifyJS() {
  log('Minifying JavaScript...');
  
  const jsFiles = CONFIG.jsFiles.filter(f => fs.existsSync(path.join(CONFIG.jsDir, f)));
  let totalOriginal = 0;
  let totalMinified = 0;
  
  for (const file of jsFiles) {
    const inputPath = path.join(CONFIG.jsDir, file);
    const outputPath = path.join(CONFIG.outDir, 'js', file);
    
    const code = fs.readFileSync(inputPath, 'utf-8');
    totalOriginal += code.length;
    
    try {
      const result = await minify(code, {
        compress: {
          passes: 2,
          pure_funcs: ['console.log', 'console.debug'], // Remove debug logs
          drop_console: false, // Keep console.error/warn
          drop_debugger: true
        },
        mangle: {
          reserved: ['CONFIG', 'STATE', 'STORAGE', 'SYNC', 'UTILS', 'CALCULATIONS', 'VALIDATION', 'RENDER'] // Keep global namespaces
        },
        format: {
          comments: false,
          ecma: 2020
        }
      });
      
      await ensureDir(path.dirname(outputPath));
      fs.writeFileSync(outputPath, result.code);
      totalMinified += result.code.length;
      
      const savings = ((1 - result.code.length / code.length) * 100).toFixed(1);
      log(`  ${file}: ${code.length} → ${result.code.length} bytes (${savings}% smaller)`);
    } catch (error) {
      log(`  ${file}: FAILED - ${error.message}`, 'error');
      // Copy original on failure
      await ensureDir(path.dirname(outputPath));
      fs.writeFileSync(outputPath, code);
    }
  }
  
  const totalSavings = ((1 - totalMinified / totalOriginal) * 100).toFixed(1);
  log(`JS Total: ${totalOriginal} → ${totalMinified} bytes (${totalSavings}% smaller)`, 'success');
}

// ============================================
// COPY ASSETS
// ============================================
function copyAssets() {
  log('Copying assets...');
  
  // Copy asset directories
  for (const dir of CONFIG.assetDirs) {
    const src = path.join('.', dir);
    const dest = path.join(CONFIG.outDir, dir);
    
    if (fs.existsSync(src)) {
      copyRecursive(src, dest);
      log(`  ${dir}/ copied`);
    }
  }
  
  // Copy root files
  for (const file of CONFIG.rootFiles) {
    const src = path.join('.', file);
    const dest = path.join(CONFIG.outDir, file);
    
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      log(`  ${file} copied`);
    } else {
      log(`  ${file} not found, skipping`, 'warn');
    }
  }
}

function copyRecursive(src, dest) {
  const stats = fs.statSync(src);
  
  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    
    const entries = fs.readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
      copyRecursive(
        path.join(src, entry.name),
        path.join(dest, entry.name)
      );
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

// ============================================
// GENERATE REPORT
// ============================================
function generateReport() {
  const reportPath = path.join(CONFIG.outDir, 'OPTIMIZATION_REPORT.md');
  const date = new Date().toISOString().split('T')[0];
  
  const report = `# Optimization Report\n\n` +
    `**Date:** ${date}\n` +
    `**Project:** Expense Splitter - Gen Z Pop Finance\n\n` +
    `## Summary\n\n` +
    `This is an optimized build for GitHub Pages deployment.\n` +
    `Original source remains in root directory (no build step required for development).\n\n` +
    `## Files Processed\n\n` +
    `- **CSS:** ${CONFIG.cssFiles.length} files minified with cssnano\n` +
    `- **JS:** ${CONFIG.jsFiles.length} files minified with terser\n` +
    `- **Assets:** Copied as-is\n\n` +
    `## Deployment\n\n` +
    `Deploy the \`dist/\` folder to GitHub Pages, or configure GitHub Actions to use this output.\n\n` +
    `## Note\n\n` +
    `This optimization is OPTIONAL. The app works perfectly without minification ` +
    `since it's vanilla JS/CSS with no build dependencies.\n`;
  
  fs.writeFileSync(reportPath, report);
  log(`Report generated: ${reportPath}`, 'success');
}

// ============================================
// MAIN
// ============================================
async function main() {
  log('Starting optimization for Expense Splitter...');
  log(`Output directory: ${CONFIG.outDir}`);
  
  // Clean output directory
  if (fs.existsSync(CONFIG.outDir)) {
    fs.rmSync(CONFIG.outDir, { recursive: true });
  }
  
  await ensureDir(CONFIG.outDir);
  await ensureDir(path.join(CONFIG.outDir, 'css'));
  await ensureDir(path.join(CONFIG.outDir, 'js'));
  
  // Run optimizations
  await minifyCSS();
  await minifyJS();
  copyAssets();
  generateReport();
  
  log('Optimization complete!', 'success');
  log(`Output: ${path.resolve(CONFIG.outDir)}`);
  log('\nTo deploy: Upload the "dist" folder to GitHub Pages');
  log('Or: Configure GitHub Actions to use this output');
}

// Run if executed directly
if (require.main === module) {
  main().catch(error => {
    log(`Optimization failed: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = { main, CONFIG };