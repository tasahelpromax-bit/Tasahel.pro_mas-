#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const vm = require('node:vm');

const htmlPath = 'public/index.html';
const html = fs.readFileSync(htmlPath, 'utf8');
const tags = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi)];
const inlineScripts = tags.filter(([, attrs, body]) =>
  !/\\bsrc\\s*=/i.test(attrs) &&
  !/\\btype\\s*=\\s*["'](?:application\\/json|application\\/ld\\+json)["']/i.test(attrs) &&
  body.trim()
);

if (inlineScripts.length === 0) {
  throw new Error('No inline JavaScript block found in public/index.html');
}

for (let i = 0; i < inlineScripts.length; i += 1) {
  const [, , source] = inlineScripts[i];
  new vm.Script(source, { filename: htmlPath + ':inline-' + (i + 1) });
}

console.log('JavaScript syntax check passed for ' + inlineScripts.length + ' inline script(s).');
