const fs = require('node:fs')
const path = require('node:path')
const out = path.join(__dirname, 'dist')
// Vercel builds in a clean checkout. Never reuse an old output directory.
if (fs.existsSync(out) && fs.readdirSync(out).length) {
  throw new Error('Build from a clean checkout with an empty dist folder.')
}
fs.mkdirSync(out, {recursive: true})
if (process.env.PROJECT_K_PRIVATE_REVIEW !== 'enabled') {
  fs.writeFileSync(path.join(out, 'index.html'),
    '<!doctype html><meta charset="utf-8"><title>Private preview</title><p>Private preview is offline.</p>')
  process.exit(0)
}
for (const page of ['index.html', 'blocks.html', 'pages.html', 'files.html', 'booth.html', 'memory-book.html']) {
  fs.copyFileSync(path.join(__dirname, 'prototype', page), path.join(out, page))
}
fs.cpSync(path.join(__dirname, 'prototype', 'files'), path.join(out, 'files'), {recursive: true})
