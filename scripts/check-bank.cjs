const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const dist = join(__dirname, '..', 'dist');
const origin = 'https://example.test/cet4/';
const fromDist = file => readFileSync(join(dist, file), 'utf8');
const present = value => typeof value === 'string' && value.trim().length > 0;
const stringList = value => Array.isArray(value) && value.every(present);
const relative = url => new URL(url, origin).pathname.slice('/cet4/'.length);
const sound = pathname => /^audio\/[\w-]+\.mp3$/.test(pathname);

function validateBank(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match => match[1]);
  const dataScripts = [
    'bank.js', 'legacy-details.js', 'extra-vocab.js', 'extra-writing.js',
    'extra-listening.js', 'extra-reading.js', 'extra-matching.js', 'reading-focus.js', 'questions.js'
  ];
  assert.deepEqual(scripts.slice(0, dataScripts.length).map(relative), dataScripts,
    'Data scripts must load in dependency order');
  const context = vm.createContext({});
  const compiled = scripts.map(script => {
    const file = relative(script);
    return new vm.Script(fromDist(file), { filename: file });
  });
  for (const script of compiled.slice(0, dataScripts.length)) script.runInContext(context);
  const data = vm.runInContext(
    '({builtIn, extraWriting, extraReading, extraMatching, extraListening, extraTranslations})', context
  );
  const { builtIn, extraWriting, extraReading, extraMatching, extraListening, extraTranslations } = data;
  const counts = { vocab: 0, write: 0, read: 0, listen: 0, translate: 0 };
  assert.equal(extraWriting.length, 50, 'New writing prompts');
  assert.equal(extraReading.length, 20, 'New careful-reading passages');
  assert.equal(extraMatching.length, 10, 'New paragraph-matching passages');
  assert.equal(extraListening.length, 20, 'New listening sets');
  assert.equal(extraTranslations.length, 20, 'New translation exercises');
  for (const group of [...extraReading, ...extraMatching, ...extraListening]) {
    assert.ok(group.questions.length >= 2, group.id + ' needs multiple questions');
  }

  // This fingerprint comes from the first GitHub Pages release. In-progress
  // mocks store numeric option indices, so both the IDs and option order matter.
  const legacy = builtIn.slice(0, 123).map(q => [q.id, q.cat, q.prompt, q.options, q.answer]);
  const fingerprint = createHash('sha256').update(JSON.stringify(legacy)).digest('hex');
  assert.equal(fingerprint, '76b1e556af66f7953341784d36dc40b2a779e0063fd40bc7af5d6e26134b2cee',
    'Original question IDs, order, text, options, and answer indices');

  const ids = new Set();
  const vocabulary = new Set();
  const audio = new Set();
  for (const q of builtIn) {
    assert.ok(present(q.id) && !ids.has(q.id), 'Invalid or duplicate ID ' + q.id);
    ids.add(q.id);
    const check = (condition, message) => assert.ok(condition, q.id + ' ' + message);
    check(Object.hasOwn(counts, q.cat), 'invalid category');
    counts[q.cat]++;
    check(present(q.prompt), 'missing prompt');
    if (q.cat === 'translate') {
      check(present(q.model) && present(q.explanation), 'missing model translation or explanation');
      continue;
    }
    if (q.cat === 'vocab') {
      const word = q.prompt.trim().toLowerCase();
      check(!vocabulary.has(word), 'duplicate core word ' + word);
      vocabulary.add(word);
    }
    check(present(q.promptZh), 'missing question translation');
    check(stringList(q.options) && q.options.length >= 4, 'missing options');
    check(new Set(q.options.map(option => option.trim())).size === q.options.length, 'duplicate options');
    check(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, 'answer index is out of range');
    check(stringList(q.optionsZh) && q.optionsZh.length === q.options.length, 'missing option translation');
    check(stringList(q.optionsReasons) && q.optionsReasons.length === q.options.length, 'missing option rationale');
    if (q.cat === 'read') {
      check(stringList(q.paragraphs) && q.paragraphs.length >= 3, 'missing reading paragraphs');
      check(stringList(q.paragraphTranslations) && q.paragraphTranslations.length === q.paragraphs.length,
        'missing full-text translation');
      check(Array.isArray(q.keywords) && q.keywords.length > 0 &&
        q.keywords.every(entry => stringList(entry) && entry.length === 2), 'missing keywords');
      check(present(q.sentence) && present(q.grammar), 'missing long-sentence breakdown');
      check(q.paragraphs.some(paragraph => paragraph.includes(q.sentence)), 'long sentence is absent from the passage');
      check(Number.isInteger(q.location) && q.location >= 0 && q.location < q.paragraphs.length, 'invalid answer location');
      if (q.kind === 'matching') {
        check(q.options.length === q.paragraphs.length && q.answer === q.location, 'matching options or answer location disagree');
      }
    }
    if (q.cat === 'listen') {
      check(present(q.script) && present(q.translation), 'missing listening script or translation');
      check(present(q.location) && q.script.includes(q.location), 'answer quote is absent from the script');
      check(present(q.audio), 'missing listening audio');
    }
    if (q.audio) {
      check(sound(q.audio) && statSync(join(dist, q.audio)).size > 0, 'missing or empty audio file');
      audio.add(q.audio);
    }
  }
  assert.equal(vocabulary.size, 500, 'Unique core vocabulary');
  assert.equal(counts.write, 80, 'Total writing prompts');
  assert.equal(counts.translate, 28, 'Total translation exercises');
  assert.equal(new Set(extraListening.map(group => group.audio)).size, 20, 'Each new listening set needs its own audio');
  for (let i = 1; i <= 10; i++) {
    const group = 'match-' + String(i).padStart(2, '0');
    assert.equal(builtIn.filter(q=>q.groupId===group && q.kind==='matching').length, 10, group);
  }
  for (const q of builtIn.filter(q=>['careful','attitude','paraphrase'].includes(q.kind))) {
    assert.ok(q.focus && present(q.focus.original) && present(q.focus.equivalent), q.id + ' needs a verified paraphrase pair');
    const sentenceCount = vm.runInContext('splitSentences', context)(q.paragraphs[q.location]).length;
    assert.ok(q.focus.evidenceIndices.every(i=>i>=0 && i<sentenceCount), q.id + ' evidence out of range');
  }
  return { scripts, audio, counts };
}

async function validateCache(html, scripts, audio) {
  const assets = new Set();
  const handlers = new Map();
  const deleted = [];
  let activeCache;
  const context = vm.createContext({
    self: {
      location: new URL(origin),
      addEventListener(name, handler) { handlers.set(name, handler); },
      skipWaiting() {},
      clients: { claim() {} }
    },
    Request: class {
      constructor(file, options) {
        assert.equal(options.cache,'reload','Installation must fetch the current deployment');
        this.url = new URL(file, origin).href;
      }
    },
    caches: {
      async keys() { return ['cet4-sprint-v1', 'cet4-sprint-v2', 'cet4-sprint-v3', 'cet4-sprint-v4', activeCache, 'unrelated-cache']; },
      async delete(cache) { deleted.push(cache); },
      async open(cache) {
        activeCache = cache;
        return {
          async addAll(files) {
            for (const file of files) {
              const url = new URL(file.url, origin);
              const path = relative(url);
              const item = statSync(join(dist, path || 'index.html'));
              assert.ok(item.isFile() && item.size > 0, 'Missing cache file ' + path);
              assets.add(url.href);
            }
          }
        };
      }
    }
  });
  vm.runInContext(fromDist('sw.js'), context, { filename: 'sw.js' });
  assert.ok(handlers.has('install'), 'Service worker must pre-cache offline assets');
  let installation;
  handlers.get('install')({ waitUntil(promise) { installation = promise; } });
  await installation;
  assert.ok(activeCache.startsWith('cet4-sprint-') && activeCache !== 'cet4-sprint-v1',
    'The expanded library needs a fresh cache version');

  const links = [...html.matchAll(/<link\s+rel="(?:manifest|stylesheet|apple-touch-icon)"\s+href="([^"]+)"/g)]
    .map(match => match[1]);
  const manifest = JSON.parse(fromDist('manifest.webmanifest'));
  const required = ['./', ...scripts, ...links, ...audio, ...manifest.icons.map(icon => icon.src)];
  for (const file of required) {
    assert.ok(assets.has(new URL(file, origin).href), 'Not available offline: ' + file);
  }
  let activation;
  handlers.get('activate')({ waitUntil(promise) { activation = promise; } });
  await activation;
  assert.deepEqual(deleted, ['cet4-sprint-v1', 'cet4-sprint-v2', 'cet4-sprint-v3', 'cet4-sprint-v4'], 'Only the obsolete app cache should be removed');
  console.log('Offline cache includes ' + assets.size + ' verified resources.');
}

async function main() {
  const html = fromDist('index.html');
  const { scripts, audio, counts } = validateBank(html);
  await validateCache(html, scripts, audio);
  console.log('Question bank and legacy IDs/order verified:', counts);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
