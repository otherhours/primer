import assert from 'node:assert/strict';
import {cp, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

// Missing edit points should fail even if TypeScript accepts an unused column.
function edit(source, before, after) {
  assert.ok(source.includes(before), 'Missing tutorial edit point: ' + before);
  return source.replace(before, after);
}

export async function verifyEnterpriseTutorial(app, web, run) {
  const guide = await readFile('docs/enterprise.md', 'utf8');
  const blocks = [...guide.matchAll(/^```tsx\n([\s\S]*?)^```$/gm)].map(match => match[1]);
  assert.equal(blocks.length, 3, 'Expected ExpenseResults, main and the review column');
  const [table, preview, column] = blocks;
  const results = join(app, 'src/ExpenseResults.tsx');
  const main = join(app, 'src/main.tsx');

  // Reuse the disposable smoke consumers, restoring plain CSS after the Tailwind check.
  for (const path of ['vite.config.ts', 'src/index.css']) {
    await cp(join('examples/react-vite', path), join(app, path));
  }
  await writeFile(results, table);
  await writeFile(main, preview);
  await run(app, 'npm', ['run', 'build']);

  // Repeat with the modules actually installed by the company registry tutorial.
  const acme = 'src/components/ui/acme';
  await cp(join(web, acme), join(app, acme), {recursive: true});
  const config = join(app, 'tsconfig.json');
  const ts = JSON.parse(await readFile(config, 'utf8'));
  ts.compilerOptions.allowJs = true;
  await writeFile(config, JSON.stringify(ts));
  const typed = edit(table, 'canEdit: boolean', 'status: string\n  canEdit: boolean');
  const pending = edit(preview, 'canEdit: true', 'status: "pending", canEdit: true');
  await writeFile(results, column + edit(typed, '{ id: "actions"', 'review,\n        { id: "actions"'));
  await writeFile(main, edit(pending, 'canEdit: false', 'status: "approved", canEdit: false'));
  await run(app, 'npm', ['run', 'build']);
  console.log('Verified both enterprise guide builds with the installed Primer and Acme sources.');
}
