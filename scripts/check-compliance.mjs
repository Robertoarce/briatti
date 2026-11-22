#!/usr/bin/env node
/**
 * briatti.com compliance guard.
 *
 * Run:  node scripts/check-compliance.mjs
 *       node scripts/check-compliance.mjs --strict
 *
 * The default run fails on a real regression: a tracker, a missing alt, a broken internal
 * link, a removed consent field, a false certification claim, or an alert() in the demo.
 * --strict also fails while the legal-identity placeholders are still in the pages, so it
 * is the gate to run before publishing.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STRICT = process.argv.includes('--strict');
const PAGE_FILES = ['index.html', 'demo.html', '404.html', 'legal.html', 'privacy.html', 'terms.html', 'licenses.html'];
const pages = new Map(PAGE_FILES.map((f) => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]));

let failures = 0;
let warnings = 0;

function pass(name, detail = '') {
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(name, detail) {
  failures++;
  console.log(`FAIL  ${name} — ${detail}`);
}
function warn(name, detail) {
  warnings++;
  console.log(`WARN  ${name} — ${detail}`);
}

function check(name, fn) {
  try {
    const result = fn();
    if (result === true || result === undefined) pass(name);
    else fail(name, result);
  } catch (error) {
    fail(name, error.message);
  }
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

// ---------------------------------------------------------------- assets and alt text
for (const [file, html] of pages) {
  check(`${file}: every img has alt`, () => {
    const bad = [...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\balt\s*=/.test(m[0]));
    return bad.length ? `${bad.length} img tag(s) without alt` : true;
  });
  check(`${file}: viewport and canonical present`, () => {
    const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
    // A 404 page is deliberately not canonical: it must not compete with a real URL.
    if (file === '404.html') return viewport ? true : 'viewport missing';
    const canonical = /<link[^>]+rel=["']canonical["']/i.test(html);
    return viewport && canonical ? true : `viewport=${viewport} canonical=${canonical}`;
  });
  check(`${file}: no external resource loads`, () => {
    const patterns = [
      /<script\b[^>]*\bsrc=["']https?:/i,
      /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']https?:/i,
      /<img\b[^>]*\bsrc=["']https?:/i,
      /<iframe\b/i,
      /@import\s+url\(\s*["']?https?:/i,
      /url\(\s*["']?https?:/i,
    ];
    const hits = patterns.filter((re) => re.test(html));
    return hits.length ? `${hits.length} external load pattern(s)` : true;
  });
}

// ---------------------------------------------------------------- tracking and storage
for (const [file, html] of pages) {
  check(`${file}: no cookies, storage or tracking`, () => {
    const banned = [
      /document\.cookie/i,
      /\blocalStorage\b/i,
      /\bsessionStorage\b/i,
      /\bindexedDB\b/i,
      /googletagmanager/i,
      /google-analytics/i,
      /gtag\s*\(/i,
      /fbq\s*\(/i,
      /hotjar/i,
      /clarity\.ms/i,
    ];
    const hits = banned.filter((re) => re.test(html));
    return hits.length ? `${hits.length} banned pattern(s)` : true;
  });
}

check('only FormSubmit is contacted', () => {
  const html = pages.get('index.html');
  const fetches = [...html.matchAll(/fetch\(\s*([^)]+)/g)].map((m) => m[1]);
  const bad = fetches.filter((f) => !/formsubmit\.co/.test(f));
  return bad.length ? `unexpected fetch target: ${bad.join(', ')}` : true;
});

// ---------------------------------------------------------------- internal links and anchors
const ids = new Map();
for (const [file, html] of pages) {
  ids.set(file, new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1])));
}

for (const [file, html] of pages) {
  check(`${file}: internal links resolve`, () => {
    const hrefs = [...html.matchAll(/\bhref=["']([^"']+)["']/g)].map((m) => m[1]);
    const broken = [];
    for (const href of hrefs) {
      if (/^(https?:|mailto:|tel:|data:|#?$)/i.test(href)) continue;
      if (href === '/') continue;
      // a query string (?v=20261118) is a cache-buster, not part of the file path
      const [targetRaw, anchor] = href.split('#');
      const target = targetRaw.split('?')[0];
      if (!target) {
        if (anchor && !ids.get(file).has(anchor)) broken.push(`#${anchor}`);
        continue;
      }
      const targetFile = target.replace(/^\.\//, '');
      if (!fs.existsSync(path.join(ROOT, targetFile))) {
        broken.push(target);
        continue;
      }
      if (anchor && targetFile.endsWith('.html')) {
        const targetIds = ids.get(targetFile) || new Set();
        if (!targetIds.has(anchor)) broken.push(`${target}#${anchor}`);
      }
    }
    return broken.length ? `broken: ${[...new Set(broken)].join(', ')}` : true;
  });
}

// ---------------------------------------------------------------- consent record
check('contact form has required terms checkbox', () => {
  const html = pages.get('index.html');
  const box = /<input[^>]+name=["']terms_accepted["'][^>]*>/i.exec(html);
  if (!box) return 'missing terms_accepted input';
  return /\brequired\b/i.test(box[0]) ? true : 'terms_accepted is not required';
});
check('contact form has separate marketing opt-in', () => {
  const html = pages.get('index.html');
  return /id=["']cf-marketing["']/i.test(html) && /name=["']marketing_consent["']/i.test(html)
    ? true
    : 'marketing checkbox or consent field missing';
});
check('acceptance record carries versions and time', () => {
  const html = pages.get('index.html');
  const needed = ['terms_version', 'privacy_version', 'terms_accepted_at', 'marketing_consent'];
  const missing = needed.filter((n) => !new RegExp(`name=["']${n}["']`, 'i').test(html));
  return missing.length ? `missing: ${missing.join(', ')}` : true;
});

// ---------------------------------------------------------------- claims and demo honesty
check('no fake certification claim', () => {
  const all = [...pages.values()].join('\n');
  const lines = all.split('\n').filter((l) => /SOC\s*2|SOC2|ISO\/IEC 27001|PCI DSS|HIPAA/i.test(l));
  const bad = lines.filter((l) => !/do not hold|does not claim|not claim|no similar certification/i.test(l));
  return bad.length ? `${bad.length} unsupported certification line(s)` : true;
});
check('demo has no alert()', () => {
  return /alert\s*\(/.test(pages.get('demo.html')) ? 'alert() found in demo.html' : true;
});
check('demo labels AI output and simulation', () => {
  const html = pages.get('demo.html');
  return /Sample AI-generated output/.test(html) && /Demo data\./.test(html) ? true : 'missing demo/AI label';
});
check('chat mock is labelled simulated', () => {
  return /Simulated example\./.test(pages.get('index.html')) ? true : 'missing simulation note';
});

// ---------------------------------------------------------------- legal content
check('privacy policy covers retention, rights, subprocessors, children and AI', () => {
  const html = pages.get('privacy.html');
  const needed = ['Retention limits', 'Your rights', 'Processors and subprocessors', 'Children', 'AI and automated decisions', 'CNIL'];
  const missing = needed.filter((s) => !html.includes(s));
  return missing.length ? `missing: ${missing.join(', ')}` : true;
});
check('terms cover refunds, no subscriptions, liability, uptime and governing law', () => {
  const html = pages.get('terms.html');
  const needed = ['Cancellation and refunds', 'Subscriptions and auto-renewal', 'Liability', 'Uptime and availability', 'Governing law and disputes'];
  const missing = needed.filter((s) => !html.includes(s));
  return missing.length ? `missing: ${missing.join(', ')}` : true;
});
check('licence page has full OFL and MIT texts', () => {
  const html = pages.get('licenses.html');
  return /SIL OPEN FONT LICENSE Version 1\.1/.test(html) && /The MIT License \(MIT\)/.test(html)
    ? true
    : 'missing licence text';
});

// ---------------------------------------------------------------- robots and sitemap
check('robots allows answer engines and blocks training crawlers', () => {
  const txt = read('robots.txt');
  const needs = [
    /User-agent:\s*OAI-SearchBot\s*\nAllow:\s*\//i,
    /User-agent:\s*GPTBot\s*\nDisallow:\s*\//i,
    /User-agent:\s*CCBot\s*\nDisallow:\s*\//i,
    /User-agent:\s*Google-Extended\s*\nDisallow:\s*\//i,
  ];
  const missing = needs.filter((re) => !re.test(txt));
  return missing.length ? `${missing.length} robots rule(s) missing` : true;
});
check('sitemap lists every public page', () => {
  const xml = read('sitemap.xml');
  const needed = ['/', '/demo.html', '/privacy.html', '/terms.html', '/legal.html', '/licenses.html'];
  const missing = needed.filter((p) => !xml.includes(`https://www.briatti.com${p}<`) && !xml.includes(`https://www.briatti.com${p}</loc>`));
  return missing.length ? `missing: ${missing.join(', ')}` : true;
});

// ---------------------------------------------------------------- placeholders (publication gate)
const placeholderHits = [];
for (const [file, html] of pages) {
  const matches = [...html.matchAll(/\[\[([A-Z0-9_]+)\]\]/g)].map((m) => m[1]);
  if (matches.length) placeholderHits.push(`${file}: ${[...new Set(matches)].join(', ')}`);
}
if (placeholderHits.length) {
  if (STRICT) fail('publication gate: no legal-identity placeholders', placeholderHits.join('; '));
  else warn('publication gate: legal-identity placeholders still present', `${placeholderHits.join('; ')} (run --strict before publishing)`);
} else {
  pass('publication gate: no legal-identity placeholders');
}

// ---------------------------------------------------------------- result
console.log('');
if (failures) {
  console.log(`${failures} failure(s), ${warnings} warning(s).`);
  process.exit(1);
}
if (STRICT && warnings) {
  console.log(`0 failures, ${warnings} warning(s). Strict mode fails on warnings.`);
  process.exit(1);
}
console.log(`All checks passed${warnings ? `, ${warnings} warning(s)` : ''}.`);
