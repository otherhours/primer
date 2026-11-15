import notami from './collections/notami.mjs';
import commonplace from './collections/commonplace.mjs';
import tally from './collections/tally.mjs';
import daybook from './collections/daybook.mjs';
import duet from './collections/duet.mjs';
import primer from './collections/primer.mjs';
import fable from './collections/fable.mjs';

// Keep study IDs and URLs stable: browser bookmarks and saved demo data use them.
export const collections = [notami, commonplace, tally, daybook, duet, primer, fable];
export const questions = Object.assign({}, ...collections.map(collection => collection.questions));
export const studies = collections.flatMap(collection => collection.studies.map(entry => {
  const kind = entry.kind || 'prototype';
  const lifecycle = entry.lifecycle || (kind === 'prototype' ? 'active' : 'reference');
  const stage = lifecycle === 'archived' ? 'Archived'
    : kind === 'mockup' ? 'Mockup'
    : kind === 'reference' ? 'Reference' : 'Exploration';
  return {
    ...entry,
    project: collection.project,
    kind,
    source: entry.source || collection.source,
    tags: [...new Set([...collection.tags, ...(entry.tags || [])])],
    question: questions[entry.group].question,
    lifecycle,
    stage,
  };
}));
