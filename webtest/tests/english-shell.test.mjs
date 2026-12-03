import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { WEB_ROOT } from '../lib/load-app.mjs';

const HAN = /[\u3400-\u9fff]/;
// Areas i18n.js never rewrites: code, logs, editable text and user-marked copy.
const SKIP = 'script,style,noscript,pre,code,textarea,.monaco-editor,[data-i18n-skip]';

// The shell copy is authored in Chinese and i18n.js rewrites it with the
// zh→en dictionary. English is the default language, so a static string with
// no dictionary hit would greet every new user in Chinese; this keeps the
// shipped markup fully English once the pass has run.
async function englishShell(file) {
  const html = await readFile(path.join(WEB_ROOT, file), 'utf8');
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'http://127.0.0.1/' });
  const { window } = dom;
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  assert.equal(window.document.documentElement.dataset.lang, 'en', `${file} should declare the English default`);
  for (const script of ['i18n-en.js', 'i18n.js']) {
    new vm.Script(await readFile(path.join(WEB_ROOT, script), 'utf8'), { filename: script })
      .runInContext(dom.getInternalVMContext());
  }
  window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));
  await new Promise((resolve) => setTimeout(resolve, 200));
  return dom;
}

function leakedCopy(window) {
  const found = new Set();
  const walker = window.document.createTreeWalker(window.document.body, 4);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest(SKIP)) continue;
    const text = node.textContent.trim();
    if (text && HAN.test(text)) found.add(text.replace(/\s+/g, ' '));
  }
  return [...found];
}

test('the English shell has no untranslated Chinese copy left', async () => {
  const dom = await englishShell('index.html');
  try {
    assert.deepEqual(leakedCopy(dom.window), []);
  } finally {
    dom.window.close();
  }
});

test('the English login page has no untranslated Chinese copy left', async () => {
  const dom = await englishShell('login.html');
  try {
    assert.deepEqual(leakedCopy(dom.window), []);
  } finally {
    dom.window.close();
  }
});
