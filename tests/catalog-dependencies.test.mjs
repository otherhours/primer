import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import test from 'node:test';
import {applyPatches, diffWords, structuredPatch} from 'diff';
import picomatch from 'picomatch';

test('catalog dependency fixes cover every locked copy and retain upstream integrity', () => {
  const {packages} = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url)));
  const fixes = {
    diff: 'https://codeload.github.com/kpdecker/jsdiff/tar.gz/a2919b09726117d5a69bb9151704ad02f6e637d1',
    picomatch: 'https://codeload.github.com/micromatch/picomatch/tar.gz/838c9d791cbd0e7c92e858f71ae38f6597416c09',
  };
  for (const [name, source] of Object.entries(fixes)) {
    const copies = Object.entries(packages).filter(([path]) => path.endsWith('node_modules/' + name));
    assert.ok(copies.length, name);
    for (const [path, entry] of copies) {
      assert.equal(entry.resolved, source, path);
      assert.match(entry.integrity, /^sha512-[a-zA-Z0-9+/]{86}==$/, path);
      assert.equal(entry.dev, true, path);
    }
  }
});

test('Astro can load word diffs through both Node entry points', () => {
  const require = createRequire(import.meta.url);
  for (const compare of [diffWords, require('diff').diffWords]) {
    const changes = compare('Primer', 'Primer UI');
    assert.equal(changes.find(change => change.added)?.value.trim(), 'UI');
  }
});

test('synchronous patch callbacks finish before the next file starts', () => {
  const patches = ['one', 'two'].map(name => structuredPatch(name, name, 'draft\n', 'ready\n'));
  const events = [];
  applyPatches(patches, {
    loadFile(file, done) {
      events.push(file.oldFileName);
      done(null, 'draft\n');
    },
    patched(file, content, done) {
      assert.equal(content, 'ready\n');
      done();
      events.push('saved');
    },
    complete(error) {
      assert.ifError(error);
      events.push('complete');
    },
  });
  assert.deepEqual(events, ['one', 'saved', 'two', 'saved', 'complete']);
});

test('catalog glob matching includes nested paths containing a line break', () => {
  const matches = picomatch('specs/**/button.yaml');
  assert.ok(matches('specs/controls/button.yaml'));
  assert.ok(matches('specs/line\nbreak/button.yaml'));
  assert.equal(matches('specs/controls/button.json'), false);
});
