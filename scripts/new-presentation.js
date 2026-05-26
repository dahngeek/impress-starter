#!/usr/bin/env node
'use strict';

const fs   = require('fs');
const path = require('path');

/* ── Parse name from args ── */
const rawName = process.argv.slice(2).join(' ').trim();

if (!rawName) {
  console.error('\nUsage: npm run new -- <presentation-name>\n');
  console.error('Example: npm run new -- My Conference Talk\n');
  process.exit(1);
}

/* ── Derive slug ── */
const slug = rawName
  .toLowerCase()
  .replace(/[^\w\s-]/g, '')
  .replace(/\s+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-|-$/g, '');

if (!slug) {
  console.error('\nInvalid name. Use letters, numbers, spaces, or hyphens.\n');
  process.exit(1);
}

const root       = path.join(__dirname, '..');
const targetDir  = path.join(root, 'presentations', slug);
const templateDir= path.join(root, 'presentations', '_template');
const manifestPath = path.join(root, 'presentations', 'manifest.json');

/* ── Guard: already exists ── */
if (fs.existsSync(targetDir)) {
  console.error(`\nPresentation "${slug}" already exists at presentations/${slug}/\n`);
  process.exit(1);
}

/* ── Guard: template missing ── */
if (!fs.existsSync(templateDir)) {
  console.error('\nTemplate directory not found: presentations/_template/\n');
  process.exit(1);
}

/* ── Copy template with placeholder substitution ── */
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    const srcPath  = path.join(src, entry);
    const destPath = path.join(dest, entry);
    const stat     = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      let content = fs.readFileSync(srcPath, 'utf8');
      content = content
        .replace(/\{\{PRESENTATION_NAME\}\}/g, rawName)
        .replace(/\{\{PRESENTATION_SLUG\}\}/g, slug);
      fs.writeFileSync(destPath, content, 'utf8');
    }
  }
}

copyDir(templateDir, targetDir);

/* ── Update manifest.json ── */
let manifest = [];
if (fs.existsSync(manifestPath)) {
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
  catch (e) { /* start fresh if corrupted */ }
}

manifest.push({
  slug,
  title: rawName,
  description: 'Add a short description of this presentation.',
  slides: 3,
  theme: 'dark',
  created: new Date().toISOString().split('T')[0]
});

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

/* ── Done ── */
console.log(`
  ✅  Created "${rawName}"

  📁  presentations/${slug}/index.html
  🎨  presentations/${slug}/style.css

  🚀  Open  →  http://localhost:3000/presentations/${slug}/

  Next steps:
    1. Edit the slides in presentations/${slug}/index.html
    2. Customize colors/styles in presentations/${slug}/style.css
    3. Add GSAP animations in the <script> block (see demo for examples)
    4. Update the slide count in presentations/manifest.json when done
`);
